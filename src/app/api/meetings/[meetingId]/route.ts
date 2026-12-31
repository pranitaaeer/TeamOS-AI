
import { NextRequest } from "next/server";
import { z } from "zod";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
  getWorkspaceAccess,
  isValidId,
} from "@/lib/api";
import { connectDB } from "@/lib/db";
import { broadcastWorkspaceEvent } from "@/lib/pusher";
import Meeting from "@/models/Meeting";
import WorkspaceMember from "@/models/WorkspaceMember";

const updateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().max(3000).optional(),
  startAt: z.coerce.date().optional(),
  endAt: z.coerce.date().optional(),
  meetingLink: z.string().url().max(2000).or(z.literal("")).optional(),
  participants: z.array(z.string()).max(100).optional(),
  agenda: z.array(z.string().trim().min(1).max(500)).max(30).optional(),
  summary: z.string().max(30000).optional(),
  transcript: z.string().max(200000).optional(),
  status: z.enum(["scheduled", "completed", "cancelled"]).optional(),
  actionItems: z.array(z.object({
    title: z.string().trim().min(1).max(300),
    assignedTo: z.string().nullable().optional(),
    dueDate: z.coerce.date().nullable().optional(),
    completed: z.boolean().optional(),
  })).max(100).optional(),
});

async function getMeetingAccess(meetingId: string, userId: string) {
  if (!isValidId(meetingId)) return null;

  await connectDB();

  const meeting = await Meeting.findById(meetingId);
  if (!meeting) return null;

  const access = await getWorkspaceAccess(
    meeting.workspace.toString(),
    userId
  );

  if (!access) return null;

  return { meeting, access };
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ meetingId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { meetingId } = await params;
    const result = await getMeetingAccess(meetingId, user.id);

    if (!result) return apiError("Meeting not found", 404);

    return apiSuccess(result.meeting);
  } catch {
    return apiError("Failed to fetch meeting", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ meetingId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { meetingId } = await params;
    const result = await getMeetingAccess(meetingId, user.id);

    if (!result) return apiError("Meeting not found", 404);

    const { meeting, access } = result;

    if (
      meeting.createdBy !== user.id &&
      !["owner", "admin"].includes(access.role)
    ) {
      return apiError("You cannot update this meeting", 403);
    }

    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid input");
    }

    const updates = parsed.data;

    const startAt = updates.startAt ?? meeting.startAt;
    const endAt = updates.endAt ?? meeting.endAt;

    if (endAt <= startAt) {
      return apiError("Meeting end time must be after start time");
    }

    if (updates.participants) {
      const participants = [...new Set(updates.participants)];

      const count = await WorkspaceMember.countDocuments({
        workspace: meeting.workspace,
        user: { $in: participants },
        status: "active",
      });

      if (count !== participants.length) {
        return apiError("One or more participants are not workspace members");
      }

      updates.participants = participants;
    }

    Object.assign(meeting, updates);
    await meeting.save();

    await broadcastWorkspaceEvent(
      meeting.workspace.toString(),
      "meeting.updated",
      {
        meetingId: meeting._id.toString(),
      }
    );

    return apiSuccess(meeting);
  } catch {
    return apiError("Failed to update meeting", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ meetingId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { meetingId } = await params;
    const result = await getMeetingAccess(meetingId, user.id);

    if (!result) return apiError("Meeting not found", 404);

    if (
      result.meeting.createdBy !== user.id &&
      !["owner", "admin"].includes(result.access.role)
    ) {
      return apiError("You cannot delete this meeting", 403);
    }

    await result.meeting.deleteOne();

    await broadcastWorkspaceEvent(
      result.meeting.workspace.toString(),
      "meeting.deleted",
      {
        meetingId: result.meeting._id.toString(),
      }
    );

    return apiSuccess({ message: "Meeting deleted successfully" });
  } catch {
    return apiError("Failed to delete meeting", 500);
  }
}
