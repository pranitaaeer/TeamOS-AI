
import { connectDB } from "@/lib/db";
import Notification from "@/models/Notification";

interface CreateNotificationInput {
  recipient: string;
  workspaceId?: string;
  sender?: string;
  title: string;
  message: string;
  type:
    | "task"
    | "project"
    | "meeting"
    | "comment"
    | "invitation"
    | "system";
  link?: string;
}

export async function createNotification(
  data: CreateNotificationInput
) {
  await connectDB();

  return Notification.create({
    recipient: data.recipient,
    workspace: data.workspaceId || null,
    sender: data.sender || null,
    title: data.title,
    message: data.message,
    type: data.type,
    link: data.link || "",
  });
}
