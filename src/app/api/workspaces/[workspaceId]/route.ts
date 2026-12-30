
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Workspace from "@/models/Workspace";
import WorkspaceMember from "@/models/WorkspaceMember";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{
    workspaceId: string;
  }>;
}

async function getAuthorizedWorkspace(
  workspaceId: string,
  userId: string
) {
  const workspace = await Workspace.findById(workspaceId);

  if (!workspace) {
    return { workspace: null, membership: null };
  }

  const membership = await WorkspaceMember.findOne({
    workspace: workspace._id,
    user: userId,
    status: "active",
  });

  if (!membership) {
    return { workspace: null, membership: null };
  }

  return { workspace, membership };
}

// GET SINGLE WORKSPACE
export async function GET(
  _request: NextRequest,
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

    const { workspaceId } = await params;

    if (!mongoose.isValidObjectId(workspaceId)) {
      return NextResponse.json(
        { message: "Invalid workspace ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const { workspace } = await getAuthorizedWorkspace(
      workspaceId,
      session.user.id
    );

    if (!workspace) {
      return NextResponse.json(
        { message: "Workspace not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ workspace });
  } catch (error) {
    console.error("Get workspace error:", error);

    return NextResponse.json(
      { message: "Failed to fetch workspace" },
      { status: 500 }
    );
  }
}

// UPDATE WORKSPACE
export async function PATCH(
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

    const { workspaceId } = await params;

    if (!mongoose.isValidObjectId(workspaceId)) {
      return NextResponse.json(
        { message: "Invalid workspace ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const { workspace, membership } = await getAuthorizedWorkspace(
      workspaceId,
      session.user.id
    );

    if (!workspace || !membership) {
      return NextResponse.json(
        { message: "Workspace not found" },
        { status: 404 }
      );
    }

    if (!["owner", "admin"].includes(membership.role)) {
      return NextResponse.json(
        { message: "You don't have permission to update this workspace" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const updates: Record<string, string> = {};

    if (body.name !== undefined) {
      const name = body.name.trim();

      if (!name || name.length > 100) {
        return NextResponse.json(
          { message: "Workspace name must be between 1 and 100 characters" },
          { status: 400 }
        );
      }

      updates.name = name;
    }

    if (body.description !== undefined) {
      updates.description = body.description.trim();
    }

    if (body.type !== undefined) {
      if (!["personal", "team"].includes(body.type)) {
        return NextResponse.json(
          { message: "Invalid workspace type" },
          { status: 400 }
        );
      }

      updates.type = body.type;
    }

    if (body.visibility !== undefined) {
      if (!["private", "public"].includes(body.visibility)) {
        return NextResponse.json(
          { message: "Invalid workspace visibility" },
          { status: 400 }
        );
      }

      updates.visibility = body.visibility;
    }

    if (body.avatar !== undefined) {
      updates.avatar = body.avatar;
    }

    const updatedWorkspace = await Workspace.findByIdAndUpdate(
      workspaceId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      message: "Workspace updated successfully",
      workspace: updatedWorkspace,
    });
  } catch (error) {
    console.error("Update workspace error:", error);

    return NextResponse.json(
      { message: "Failed to update workspace" },
      { status: 500 }
    );
  }
}

// DELETE WORKSPACE
export async function DELETE(
  _request: NextRequest,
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

    const { workspaceId } = await params;

    if (!mongoose.isValidObjectId(workspaceId)) {
      return NextResponse.json(
        { message: "Invalid workspace ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return NextResponse.json(
        { message: "Workspace not found" },
        { status: 404 }
      );
    }

    if (workspace.owner !== session.user.id) {
      return NextResponse.json(
        { message: "Only the workspace owner can delete it" },
        { status: 403 }
      );
    }

    await WorkspaceMember.deleteMany({
      workspace: workspace._id,
    });

    await workspace.deleteOne();

    return NextResponse.json({
      message: "Workspace deleted successfully",
    });
  } catch (error) {
    console.error("Delete workspace error:", error);

    return NextResponse.json(
      { message: "Failed to delete workspace" },
      { status: 500 }
    );
  }
}
