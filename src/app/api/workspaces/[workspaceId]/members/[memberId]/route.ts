
import { NextRequest } from "next/server";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
  getWorkspaceAccess,
  isValidId,
} from "@/lib/api";
import { broadcastWorkspaceEvent } from "@/lib/pusher";
import WorkspaceMember from "@/models/WorkspaceMember";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string; memberId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { workspaceId, memberId } = await params;

    if (!isValidId(workspaceId) || !isValidId(memberId)) {
      return apiError("Invalid ID");
    }

    const access = await getWorkspaceAccess(workspaceId, user.id);
    if (!access) return apiError("Workspace not found", 404);

    if (access.role !== "owner") {
      return apiError("Only the workspace owner can change member roles", 403);
    }

    const body = await request.json();

    if (!["admin", "member"].includes(body.role)) {
      return apiError("Invalid role");
    }

    const member = await WorkspaceMember.findOneAndUpdate(
      {
        _id: memberId,
        workspace: workspaceId,
        status: "active",
        role: { $ne: "owner" },
      },
      { $set: { role: body.role } },
      { new: true, runValidators: true }
    );

    if (!member) return apiError("Member not found", 404);

    await broadcastWorkspaceEvent(
      workspaceId,
      "member.updated",
      {
        memberId: member._id.toString(),
      }
    );

    return apiSuccess(member);
  } catch {
    return apiError("Failed to update member", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string; memberId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { workspaceId, memberId } = await params;

    if (!isValidId(workspaceId) || !isValidId(memberId)) {
      return apiError("Invalid ID");
    }

    const access = await getWorkspaceAccess(workspaceId, user.id);
    if (!access) return apiError("Workspace not found", 404);

    if (!["owner", "admin"].includes(access.role)) {
      return apiError("You cannot remove team members", 403);
    }

    const member = await WorkspaceMember.findOne({
      _id: memberId,
      workspace: workspaceId,
      status: "active",
    });

    if (!member) return apiError("Member not found", 404);
    if (member.role === "owner") {
      return apiError("Workspace owner cannot be removed", 403);
    }

    if (access.role === "admin" && member.role === "admin") {
      return apiError("Admins cannot remove other admins", 403);
    }

    member.status = "removed";
    await member.save();

    await broadcastWorkspaceEvent(
      workspaceId,
      "member.removed",
      {
        memberId: member._id.toString(),
      }
    );

    return apiSuccess({ message: "Member removed successfully" });
  } catch {
    return apiError("Failed to remove member", 500);
  }
}
