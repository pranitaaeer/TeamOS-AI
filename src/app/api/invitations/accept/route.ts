
import { NextRequest } from "next/server";
import crypto from "crypto";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
} from "@/lib/api";
import { connectDB } from "@/lib/db";
import WorkspaceInvitation from "@/models/WorkspaceInvitation";
import WorkspaceMember from "@/models/WorkspaceMember";
import { logActivity } from "@/lib/activity";
import { createNotification } from "@/lib/notifications";
import { broadcastWorkspaceEvent } from "@/lib/pusher";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Please login first", 401);

    const { token } = await request.json();

    if (typeof token !== "string" || token.length !== 64) {
      return apiError("Invalid invitation token");
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    await connectDB();

    const invitation = await WorkspaceInvitation.findOne({
      tokenHash,
      status: "pending",
      expiresAt: { $gt: new Date() },
    }).select("+tokenHash");

    if (!invitation) {
      return apiError("Invitation is invalid or expired", 404);
    }

    if (invitation.email.toLowerCase() !== user.email.toLowerCase()) {
      return apiError(
        "Please login with the email address that received this invitation",
        403
      );
    }

    // Reactivate an old removed membership instead of inserting a duplicate.
    const member = await WorkspaceMember.findOneAndUpdate(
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
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    // Only one request can consume a pending invitation.
    const consumed = await WorkspaceInvitation.findOneAndUpdate(
      {
        _id: invitation._id,
        status: "pending",
        tokenHash,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: { status: "accepted" },
        $unset: { tokenHash: 1 },
      },
      { new: true }
    );

    if (!consumed) {
      // Membership is harmlessly idempotent; another request consumed invite.
      return apiError("This invitation has already been used", 409);
    }

    if (!member) {
      return apiError("Failed to add workspace member", 500);
    }

    await broadcastWorkspaceEvent(
      invitation.workspace.toString(),
      "member.added",
      {
        memberId: member._id.toString(),
      }
    );

    await logActivity({
      workspaceId: invitation.workspace.toString(),
      userId: user.id,
      action: "joined",
      entityType: "member",
      description: `${user.name || user.email} joined the workspace`,
    });

    await createNotification({
      recipient: invitation.invitedBy,
      workspaceId: invitation.workspace.toString(),
      sender: user.id,
      title: "Invitation accepted",
      message: `${user.name || user.email} joined your workspace.`,
      type: "invitation",
      link: "/team",
    });

    return apiSuccess({
      message: "Invitation accepted successfully",
      workspaceId: invitation.workspace,
    });
  } catch {
    return apiError("Failed to accept invitation", 500);
  }
}
