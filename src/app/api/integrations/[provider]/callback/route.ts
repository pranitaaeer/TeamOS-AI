
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { google } from "googleapis";

import { connectDB } from "@/lib/db";
import OAuthState from "@/models/OAuthState";
import Integration from "@/models/Integration";
import { encryptToken } from "@/lib/integration-crypto";

interface RouteContext {
  params: Promise<{ provider: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  const { provider } = await params;

  const appUrl = process.env.APP_URL || "http://localhost:3000";

  try {
    const code = request.nextUrl.searchParams.get("code");
    const state = request.nextUrl.searchParams.get("state");
    const oauthError = request.nextUrl.searchParams.get("error");

    if (oauthError || !code || !state) {
      return NextResponse.redirect(
        `${appUrl}/settings?integration=cancelled`
      );
    }

    if (!["github", "google-calendar"].includes(provider)) {
      return NextResponse.redirect(
        `${appUrl}/settings?integration=invalid`
      );
    }

    await connectDB();

    const stateHash = crypto
      .createHash("sha256")
      .update(state)
      .digest("hex");

    const stateRecord = await OAuthState.findOneAndDelete({
      stateHash,
      provider: provider as "github" | "google-calendar",
      expiresAt: { $gt: new Date() },
    });

    if (!stateRecord) {
      return NextResponse.redirect(
        `${appUrl}/settings?integration=invalid_state`
      );
    }

    let accessToken = "";
    let refreshToken: string | undefined;
    let expiresAt: Date | undefined;
    let accountId = "";
    let accountName = "";
    let scopes: string[] = [];

    const redirectUri =
      `${appUrl}/api/integrations/${provider}/callback`;

    if (provider === "github") {
      const tokenResponse = await fetch(
        "https://github.com/login/oauth/access_token",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            client_id: process.env.GITHUB_CLIENT_ID,
            client_secret: process.env.GITHUB_CLIENT_SECRET,
            code,
            redirect_uri: redirectUri,
          }),
        }
      );

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok || tokenData.error || !tokenData.access_token) {
        throw new Error("GitHub token exchange failed");
      }

      accessToken = tokenData.access_token;
      scopes = (tokenData.scope || "").split(",").filter(Boolean);

      const userResponse = await fetch(
        "https://api.github.com/user",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
          },
        }
      );

      if (!userResponse.ok) {
        throw new Error("Could not fetch GitHub account");
      }

      const githubUser = await userResponse.json();

      accountId = String(githubUser.id);
      accountName = githubUser.login;
    } else {
      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        redirectUri
      );

      const { tokens } = await oauth2Client.getToken(code);

      if (!tokens.access_token) {
        throw new Error("Google token exchange failed");
      }

      oauth2Client.setCredentials(tokens);

      const oauth2 = google.oauth2({
        auth: oauth2Client,
        version: "v2",
      });

      const { data } = await oauth2.userinfo.get();

      if (!data.id || !data.email) {
        throw new Error("Could not fetch Google account");
      }

      accessToken = tokens.access_token;
      refreshToken = tokens.refresh_token || undefined;
      expiresAt = tokens.expiry_date
        ? new Date(tokens.expiry_date)
        : undefined;

      accountId = data.id;
      accountName = data.email;
      scopes = (tokens.scope || "").split(" ").filter(Boolean);
    }

    await Integration.findOneAndUpdate(
      {
        workspace: stateRecord.workspace,
        user: stateRecord.user,
        provider,
      } as any,
      {
        $set: {
          accountId,
          accountName,
          accessToken: encryptToken(accessToken),
          ...(refreshToken
            ? { refreshToken: encryptToken(refreshToken) }
            : {}),
          expiresAt,
          scopes,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    return NextResponse.redirect(
      `${appUrl}/settings?integration=${provider}&status=connected`
    );
  } catch (error) {
    console.error("Integration callback error:", error);

    return NextResponse.redirect(
      `${appUrl}/settings?integration=${provider}&status=failed`
    );
  }
}
