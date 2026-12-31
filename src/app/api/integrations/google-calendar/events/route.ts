
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { google } from "googleapis";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Integration from "@/models/Integration";
import WorkspaceMember from "@/models/WorkspaceMember";
import { decryptToken, encryptToken } from "@/lib/integration-crypto";

export async function GET(request: NextRequest) {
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

    const workspaceId =
      request.nextUrl.searchParams.get("workspaceId");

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
        { message: "Access denied" },
        { status: 403 }
      );
    }

    const integration = await Integration.findOne({
      workspace: workspaceId,
      user: session.user.id,
      provider: "google-calendar",
    }).select("+accessToken +refreshToken");

    if (!integration) {
      return NextResponse.json(
        { message: "Google Calendar is not connected" },
        { status: 404 }
      );
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      `${process.env.APP_URL}/api/integrations/google-calendar/callback`
    );

    oauth2Client.setCredentials({
      access_token: decryptToken(integration.accessToken),
      refresh_token: integration.refreshToken
        ? decryptToken(integration.refreshToken)
        : undefined,
      expiry_date: integration.expiresAt?.getTime(),
    });

    oauth2Client.on("tokens", async (tokens) => {
      try {
        const updates: Record<string, unknown> = {};

        if (tokens.access_token) {
          updates.accessToken = encryptToken(tokens.access_token);
        }

        if (tokens.refresh_token) {
          updates.refreshToken = encryptToken(tokens.refresh_token);
        }

        if (tokens.expiry_date) {
          updates.expiresAt = new Date(tokens.expiry_date);
        }

        if (Object.keys(updates).length) {
          await Integration.updateOne(
            { _id: integration._id },
            { $set: updates }
          );
        }
      } catch (error) {
        console.error("Google token update error:", error);
      }
    });

    const calendar = google.calendar({
      version: "v3",
      auth: oauth2Client,
    });

    const calendarId =
      request.nextUrl.searchParams.get("calendarId") || "primary";

    const result = await calendar.events.list({
      calendarId,
      timeMin: new Date().toISOString(),
      maxResults: 50,
      singleEvents: true,
      orderBy: "startTime",
    });

    return NextResponse.json({
      events: (result.data.items || []).map((event) => ({
        id: event.id,
        title: event.summary,
        description: event.description,
        start: event.start?.dateTime || event.start?.date,
        end: event.end?.dateTime || event.end?.date,
        meetingLink: event.hangoutLink,
        url: event.htmlLink,
        status: event.status,
      })),
    });
  } catch (error) {
    console.error("Google Calendar events error:", error);

    return NextResponse.json(
      { message: "Failed to fetch calendar events" },
      { status: 500 }
    );
  }
}
