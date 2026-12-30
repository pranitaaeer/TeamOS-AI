
import { NextRequest } from "next/server";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
  getPagination,
} from "@/lib/api";
import { connectDB } from "@/lib/db";
import Notification from "@/models/Notification";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    await connectDB();

    const params = request.nextUrl.searchParams;
    const { page, limit, skip } = getPagination(params);

    const filter: Record<string, unknown> = {
      recipient: user.id,
    };

    const read = params.get("read");

    if (read === "true") filter.isRead = true;
    if (read === "false") filter.isRead = false;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(filter),
      Notification.countDocuments({
        recipient: user.id,
        isRead: false,
      }),
    ]);

    return apiSuccess({
      notifications,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch {
    return apiError("Failed to fetch notifications", 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    await connectDB();

    const body = await request.json();

    if (body.markAllRead === true) {
      const result = await Notification.updateMany(
        { recipient: user.id, isRead: false },
        { $set: { isRead: true, readAt: new Date() } }
      );

      return apiSuccess({
        message: "All notifications marked as read",
        modifiedCount: result.modifiedCount,
      });
    }

    if (typeof body.notificationId !== "string") {
      return apiError("notificationId is required");
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: body.notificationId,
        recipient: user.id,
      },
      {
        $set: { isRead: true, readAt: new Date() },
      },
      { new: true }
    );

    if (!notification) return apiError("Notification not found", 404);

    return apiSuccess(notification);
  } catch {
    return apiError("Failed to update notifications", 500);
  }
}
