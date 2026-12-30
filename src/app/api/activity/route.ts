
import { NextRequest } from "next/server";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
  getPagination,
  getWorkspaceAccess,
  isValidId,
} from "@/lib/api";
import { connectDB } from "@/lib/db";
import Activity from "@/models/Activity";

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

    const filter: Record<string, unknown> = {
      workspace: workspaceId,
    };

    const entityType = params.get("entityType");
    const allowedTypes = [
      "workspace",
      "project",
      "task",
      "meeting",
      "document",
      "member",
    ];

    if (entityType) {
      if (!allowedTypes.includes(entityType)) {
        return apiError("Invalid entity type");
      }

      filter.entityType = entityType;
    }

    const [activities, total] = await Promise.all([
      Activity.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Activity.countDocuments(filter),
    ]);

    return apiSuccess({
      activities,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch {
    return apiError("Failed to fetch activity", 500);
  }
}
