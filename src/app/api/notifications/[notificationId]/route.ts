
import { NextRequest } from "next/server";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
  isValidId,
} from "@/lib/api";
import { connectDB } from "@/lib/db";
import Notification from "@/models/Notification";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ notificationId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { notificationId } = await params;

    if (!isValidId(notificationId)) {
      return apiError("Invalid notification ID");
    }

    await connectDB();

    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      recipient: user.id,
    });

    if (!notification) return apiError("Notification not found", 404);

    return apiSuccess({ message: "Notification deleted successfully" });
  } catch {
    return apiError("Failed to delete notification", 500);
  }
}
