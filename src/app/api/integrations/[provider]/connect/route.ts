
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import crypto from "node:crypto";
import { google } from "googleapis";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WorkspaceMember from "@/models/WorkspaceMember";
import OAuthState from "@/models/OAuthState";

interface RouteContext {
  params: Promise<{ provider: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { provider } = await params;
    const workspaceId =
      request.nextUrl.searchParams.get("workspaceId");

    if (provider !== "github" && provider !== "google-calendar") {
      return NextResponse.json(
        { message: "Unsupported integration" },
        { status: 400 }
      );
    }

    const oauthProvider = provider;

    if (!workspaceId) {
      return NextResponse.json(
        { message: "Workspace ID is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const membership = await WorkspaceMember.findOne({
      workspace: workspaceId,
      user: session.user.id,
      status: "active",
    });

    if (!membership) {
      return NextResponse.json(
        { message: "Workspace access denied" },
        { status: 403 }
      );
    }

    const state = crypto.randomBytes(32).toString("hex");

    const stateHash = crypto
      .createHash("sha256")
      .update(state)
      .digest("hex");

    await OAuthState.create({
      stateHash,
      provider,
      workspace: workspaceId,
      user: session.user.id,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    const redirectUri =
      `${process.env.APP_URL}/api/integrations/${provider}/callback`;

    let authorizationUrl: string;

    if (provider === "github") {
      const url = new URL(
        "https://github.com/login/oauth/authorize"
      );

      url.searchParams.set(
        "client_id",
        process.env.GITHUB_CLIENT_ID!
      );
      url.searchParams.set("redirect_uri", redirectUri);
      url.searchParams.set("state", state);
      url.searchParams.set("scope", "read:user user:email public_repo");

      authorizationUrl = url.toString();
    } else {
      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        redirectUri
      );

      authorizationUrl = oauth2Client.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: [
          "openid",
          "email",
          "profile",
          "https://www.googleapis.com/auth/calendar.readonly",
          "https://www.googleapis.com/auth/calendar.calendarlist.readonly",
        ],
        state,
      });
    }

    return NextResponse.redirect(authorizationUrl);
  } catch (error) {
    console.error("Integration connect error:", error);

    return NextResponse.json(
      { message: "Could not start integration" },
      { status: 500 }
    );
  }
}
