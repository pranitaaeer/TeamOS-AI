
import { connectDB } from "@/lib/db";
import Activity from "@/models/Activity";

interface LogActivityInput {
  workspaceId: string;
  userId: string;
  action:
    | "created"
    | "updated"
    | "deleted"
    | "completed"
    | "assigned"
    | "invited"
    | "joined"
    | "commented"
    | "uploaded"
    | "scheduled";
  entityType:
    | "workspace"
    | "project"
    | "task"
    | "meeting"
    | "document"
    | "member";
  entityId?: string;
  description: string;
  metadata?: Record<string, unknown>;
}

export async function logActivity(data: LogActivityInput) {
  await connectDB();

  return Activity.create({
    workspace: data.workspaceId,
    user: data.userId,
    action: data.action,
    entityType: data.entityType,
    entityId: data.entityId || null,
    description: data.description,
    metadata: data.metadata || {},
  });
}
