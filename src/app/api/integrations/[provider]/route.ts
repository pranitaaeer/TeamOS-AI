
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Integration from "@/models/Integration";
import WorkspaceMember from "@/models/WorkspaceMember";

interface RouteContext {
  params: Promise<{ provider: string }>;
}

export async function DELETE(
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

    if (
      !["github", "google-calendar"].includes(provider) ||
      !workspaceId
    ) {
      return NextResponse.json(
        { message: "Invalid integration or workspace" },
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

    await Integration.deleteOne({
      workspace: workspaceId,
      user: session.user.id,
      provider: provider as "github" | "google-calendar",
    });

    return NextResponse.json({
      message: "Integration disconnected successfully",
    });
  } catch (error) {
    console.error("Disconnect integration error:", error);

    return NextResponse.json(
      { message: "Failed to disconnect integration" },
      { status: 500 }
    );
  }
}
