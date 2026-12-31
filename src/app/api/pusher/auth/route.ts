
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WorkspaceMember from "@/models/WorkspaceMember";
import { pusherServer } from "@/lib/pusher";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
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

    if (!pusherServer) {
      return NextResponse.json(
        { message: "Real-time service is not configured" },
        { status: 503 }
      );
    }

    const formData = await request.formData();

    const socketId = formData.get("socket_id");
    const channelName = formData.get("channel_name");

    if (
      typeof socketId !== "string" ||
      typeof channelName !== "string"
    ) {
      return NextResponse.json(
        { message: "Invalid channel authorization request" },
        { status: 400 }
      );
    }

    const match = channelName.match(
      /^private-workspace-([a-f\d]{24})$/i
    );

    if (!match) {
      return NextResponse.json(
        { message: "Invalid channel" },
        { status: 400 }
      );
    }

    await connectDB();

    const membership = await WorkspaceMember.findOne({
      workspace: match[1],
      user: session.user.id,
      status: "active",
    });

    if (!membership) {
      return NextResponse.json(
        { message: "Channel access denied" },
        { status: 403 }
      );
    }

    const authorization = pusherServer.authorizeChannel(
      socketId,
      channelName
    );

    return NextResponse.json(authorization);
  } catch (error) {
    console.error("Pusher authorization error:", error);

    return NextResponse.json(
      { message: "Channel authorization failed" },
      { status: 500 }
    );
  }
}
