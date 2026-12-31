
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Settings2,
  FolderKanban,
  MessageSquare,
  CalendarDays,
  UserPlus,
  Sparkles,
  Clock3,
  ArrowUpRight,
} from "lucide-react";

type NotificationType =
  | "task"
  | "project"
  | "comment"
  | "meeting"
  | "invitation"
  | "system";

type Notification = {
  _id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
};

const iconMap = {
  task: FolderKanban,
  project: FolderKanban,
  comment: MessageSquare,
  meeting: CalendarDays,
  invitation: UserPlus,
  system: Sparkles,
};

const colorMap = {
  task: "bg-blue-500/10 text-blue-400",
  project: "bg-blue-500/10 text-blue-400",
  comment: "bg-pink-500/10 text-pink-400",
  meeting: "bg-amber-500/10 text-amber-400",
  invitation: "bg-emerald-500/10 text-emerald-400",
  system: "bg-violet-500/10 text-violet-400",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState("all");
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/notifications?page=1&limit=100"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch notifications");
      }

      const result = data.data ?? data;

      setNotifications(result.notifications ?? []);
      setUnreadCount(result.unreadCount ?? 0);
      setTotalCount(result.pagination?.total ?? result.notifications?.length ?? 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load notifications"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "unread") return !item.isRead;
    if (filter === "read") return item.isRead;
    return true;
  });

  const markRead = async (id: string) => {
    const notification = notifications.find((item) => item._id === id);

    if (!notification || notification.isRead) return;

    try {
      setUpdating(id);

      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          notificationId: id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to mark as read");
      }

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to update notification"
      );
    } finally {
      setUpdating(null);
    }
  };

  const markAllRead = async () => {
    if (unreadCount === 0) return;

    try {
      setUpdating("all");

      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          markAllRead: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update notifications");
      }

      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to mark all as read"
      );
    } finally {
      setUpdating(null);
    }
  };

  const deleteNotification = async (id: string) => {
    const notification = notifications.find((item) => item._id === id);

    if (!notification) return;

    try {
      setUpdating(id);

      const response = await fetch(`/api/notifications/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete notification");
      }

      setNotifications((prev) =>
        prev.filter((item) => item._id !== id)
      );

      setTotalCount((prev) => Math.max(0, prev - 1));

      if (!notification.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to delete notification"
      );
    } finally {
      setUpdating(null);
    }
  };

  const getRelativeTime = (date: string) => {
    const seconds = Math.floor(
      (Date.now() - new Date(date).getTime()) / 1000
    );

    if (seconds < 60) return "Just now";

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minutes ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} days ago`;

    return new Date(date).toLocaleDateString();
  };

  const getNotificationLink = (item: Notification) => {
    if (item.link) return item.link;

    switch (item.type) {
      case "task":
        return "/tasks";
      case "project":
        return "/projects";
      case "comment":
        return "/tasks";
      case "meeting":
        return "/meetings";
      case "invitation":
        return "/team";
      default:
        return "/dashboard";
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-violet-400">
            <Bell size={17} />
            <span className="text-xs font-medium uppercase tracking-wider">
              Your updates
            </span>
          </div>

          <h1 className="text-2xl font-semibold text-white sm:text-3xl">
            Notifications
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Stay updated with everything happening in your workspace.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/settings"
            className="rounded-xl border border-white/10 p-2.5 text-zinc-400 hover:bg-white/5 hover:text-white"
            title="Notification settings"
          >
            <Settings2 size={18} />
          </Link>

          <button
            onClick={markAllRead}
            disabled={unreadCount === 0 || updating === "all"}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#15151d] px-3 py-2.5 text-xs text-zinc-300 hover:bg-white/5 disabled:opacity-40"
          >
            <CheckCheck size={15} />
            Mark all read
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total notifications", value: totalCount },
          { label: "Unread", value: unreadCount },
          { label: "Read", value: Math.max(0, totalCount - unreadCount) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/[0.07] bg-[#111118] p-5"
          >
            <p className="text-xs text-zinc-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Notifications */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111118]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] p-4 sm:px-5">
          <div className="flex gap-1 rounded-xl bg-[#191922] p-1">
            {[
              { label: "All", value: "all" },
              { label: "Unread", value: "unread" },
              { label: "Read", value: "read" },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-lg px-4 py-2 text-xs transition ${
                  filter === item.value
                    ? "bg-violet-600 text-white"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-zinc-500">
            {filteredNotifications.length} notifications
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-4 px-5 py-16 text-center">
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={fetchNotifications}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-500"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {filteredNotifications.map((item) => {
              const Icon = iconMap[item.type] ?? Sparkles;

              return (
                <div
                  key={item._id}
                  className={`group flex gap-3 p-4 transition hover:bg-white/[0.02] sm:gap-4 sm:px-5 ${
                    !item.isRead ? "bg-violet-500/[0.025]" : ""
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      colorMap[item.type] ?? colorMap.system
                    }`}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-white">
                        {item.title}
                      </p>

                      {!item.isRead && (
                        <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                      )}
                    </div>

                    <p className="mt-1 text-sm leading-6 text-zinc-400">
                      {item.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      <span className="flex items-center gap-1.5 text-xs text-zinc-600">
                        <Clock3 size={12} />
                        {getRelativeTime(item.createdAt)}
                      </span>

                      <Link
                        href={getNotificationLink(item)}
                        onClick={() => markRead(item._id)}
                        className="flex items-center gap-1 text-xs font-medium text-violet-400 hover:text-violet-300"
                      >
                        View details
                        <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-start gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                    {!item.isRead && (
                      <button
                        onClick={() => markRead(item._id)}
                        disabled={updating === item._id}
                        title="Mark as read"
                        className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-emerald-400 disabled:opacity-50"
                      >
                        <Check size={15} />
                      </button>
                    )}

                    <button
                      onClick={() => deleteNotification(item._id)}
                      disabled={updating === item._id}
                      title="Delete notification"
                      className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-red-400 disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredNotifications.length === 0 && (
              <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-500">
                  <Bell size={24} />
                </div>

                <h3 className="font-medium text-white">
                  No notifications found
                </h3>

                <p className="mt-2 text-sm text-zinc-500">
                  You're all caught up in this category.
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
