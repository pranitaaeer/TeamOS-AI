
import { NextRequest } from "next/server";
import { z } from "zod";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
  getPagination,
  getWorkspaceAccess,
  isValidId,
} from "@/lib/api";
import { connectDB } from "@/lib/db";
import Meeting from "@/models/Meeting";
import WorkspaceMember from "@/models/WorkspaceMember";
import { broadcastWorkspaceEvent } from "@/lib/pusher";

const createMeetingSchema = z.object({
  workspaceId: z.string(),
  title: z.string().trim().min(1).max(200),
  description: z.string().max(3000).optional().default(""),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  meetingLink: z.string().url().max(2000).or(z.literal("")).optional(),
  participants: z.array(z.string()).max(100).optional().default([]),
  agenda: z.array(z.string().trim().min(1).max(500)).max(30).optional().default([]),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const params = request.nextUrl.searchParams;
    const workspaceId = params.get("workspaceId");

    if (!workspaceId || !isValidId(workspaceId)) {
      return apiError("Valid workspaceId is required");
    }

    const access = await getWorkspaceAccess(workspaceId, user.id);
    if (!access) return apiError("Workspace not found", 404);

    await connectDB();

    const { page, limit, skip } = getPagination(params);
    const status = params.get("status");

    const filter: Record<string, unknown> = { workspace: workspaceId };

    if (status && ["scheduled", "completed", "cancelled"].includes(status)) {
      filter.status = status;
    }

    const [meetings, total] = await Promise.all([
      Meeting.find(filter)
        .sort({ startAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Meeting.countDocuments(filter),
    ]);

    return apiSuccess({
      meetings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch {
    return apiError("Failed to fetch meetings", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const parsed = createMeetingSchema.safeParse(await request.json());
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid input");
    }

    const data = parsed.data;

    if (!isValidId(data.workspaceId)) return apiError("Invalid workspace ID");
    if (data.endAt <= data.startAt) {
      return apiError("Meeting end time must be after start time");
    }

    const access = await getWorkspaceAccess(data.workspaceId, user.id);
    if (!access) return apiError("Workspace not found", 404);

    await connectDB();

    const participants = [...new Set(data.participants)];

    if (participants.length) {
      const count = await WorkspaceMember.countDocuments({
        workspace: data.workspaceId,
        user: { $in: participants },
        status: "active",
      });

      if (count !== participants.length) {
        return apiError("One or more participants are not active workspace members");
      }
    }

    const meeting = await Meeting.create({
      workspace: data.workspaceId,
      title: data.title,
      description: data.description,
      startAt: data.startAt,
      endAt: data.endAt,
      meetingLink: data.meetingLink || "",
      participants,
      agenda: data.agenda,
      createdBy: user.id,
    });

    await broadcastWorkspaceEvent(
      meeting.workspace.toString(),
      "meeting.created",
      {
        meetingId: meeting._id.toString(),
      }
    );

    return apiSuccess(meeting, 201);
  } catch {
    return apiError("Failed to create meeting", 500);
  }
}
