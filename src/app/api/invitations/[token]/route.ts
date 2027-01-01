
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

import { connectDB } from "@/lib/db";
import { apiError, getCurrentUser } from "@/lib/api";

import Workspace from "@/models/Workspace";
import WorkspaceMember from "@/models/WorkspaceMember";
import WorkspaceInvitation from "@/models/WorkspaceInvitation";

async function getInvitation(token: string) {
  if (!token || token.length !== 64) return null;

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  return WorkspaceInvitation.findOne({
    tokenHash,
    status: "pending",
  })
    .select("+tokenHash")
    .lean();
}

// Preview invitation details
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    await connectDB();

    const { token } = await params;
    const invitation = await getInvitation(token);

    if (!invitation) {
      return apiError("Invitation is invalid or no longer available", 404);
    }

    if (new Date(invitation.expiresAt) <= new Date()) {
      await WorkspaceInvitation.findByIdAndUpdate(invitation._id, {
        status: "expired",
      });

      return apiError("This invitation has expired", 410);
    }

    const workspace = await Workspace.findById(invitation.workspace)
      .select("name")
      .lean();

    if (!workspace) {
      return apiError("Workspace not found", 404);
    }

    return NextResponse.json({
      invitation: {
        email: invitation.email,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
        workspaceName: workspace.name,
      },
    });
  } catch (error) {
    console.error("Fetch invitation error:", error);
    return apiError("Failed to load invitation", 500);
  }
}

// Accept invitation
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return apiError("Please log in to accept this invitation", 401);
    }

    await connectDB();

    const { token } = await params;
    const invitation = await getInvitation(token);

    if (!invitation) {
      return apiError("Invitation is invalid or has already been used", 404);
    }

    if (new Date(invitation.expiresAt) <= new Date()) {
      await WorkspaceInvitation.findByIdAndUpdate(invitation._id, {
        status: "expired",
      });

      return apiError("This invitation has expired", 410);
    }

    if (user.email?.toLowerCase() !== invitation.email.toLowerCase()) {
      return apiError(
        `Please log in with ${invitation.email} to accept this invitation`,
        403
      );
    }

    const workspace = await Workspace.findById(invitation.workspace);

    if (!workspace) {
      return apiError("Workspace not found", 404);
    }

    await WorkspaceMember.findOneAndUpdate(
      {
        workspace: invitation.workspace,
        user: user.id,
      },
      {
        $set: {
          role: invitation.role,
          status: "active",
          joinedAt: new Date(),
          invitedBy: invitation.invitedBy,
        },
      },
      { upsert: true, new: true }
    );

    const accepted = await WorkspaceInvitation.findOneAndUpdate(
      {
        _id: invitation._id,
        status: "pending",
        expiresAt: { $gt: new Date() },
      },
      {
        $set: { status: "accepted" },
      },
      { new: true }
    );

    if (!accepted) {
      return apiError("This invitation has already been used or expired", 409);
    }

    return NextResponse.json({
      message: "Workspace invitation accepted successfully",
      workspaceId: String(workspace._id),
      workspaceName: workspace.name,
    });
  } catch (error) {
    console.error("Accept invitation error:", error);
    return apiError("Failed to accept invitation", 500);
  }
}
