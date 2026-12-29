
"use client";

import { useState } from "react";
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

type Notification = {
  id: number;
  type: "task" | "comment" | "meeting" | "team" | "ai";
  title: string;
  description: string;
  time: string;
  read: boolean;
  href: string;
};

const initialNotifications: Notification[] = [
  {
    id: 1,
    type: "task",
    title: "Task assigned to you",
    description: "Alex assigned you the task 'Implement project activity API'.",
    time: "10 minutes ago",
    read: false,
    href: "/tasks",
  },
  {
    id: 2,
    type: "comment",
    title: "New comment on your task",
    description: "Sarah Chen commented on 'Update dashboard components'.",
    time: "1 hour ago",
    read: false,
    href: "/tasks",
  },
  {
    id: 3,
    type: "meeting",
    title: "Upcoming meeting",
    description: "Weekly Product Sync is scheduled for tomorrow.",
    time: "3 hours ago",
    read: false,
    href: "/meetings",
  },
  {
    id: 4,
    type: "team",
    title: "New team member",
    description: "Emily Davis joined the Product Team workspace.",
    time: "Yesterday",
    read: true,
    href: "/team",
  },
  {
    id: 5,
    type: "ai",
    title: "AI project insight available",
    description: "TeamOS detected potential delays in Website Redesign.",
    time: "Yesterday",
    read: true,
    href: "/assistant",
  },
  {
    id: 6,
    type: "task",
    title: "Task completed",
    description: "The task 'Create design system' was marked as completed.",
    time: "2 days ago",
    read: true,
    href: "/tasks",
  },
];

const iconMap = {
  task: FolderKanban,
  comment: MessageSquare,
  meeting: CalendarDays,
  team: UserPlus,
  ai: Sparkles,
};

const colorMap = {
  task: "bg-blue-500/10 text-blue-400",
  comment: "bg-pink-500/10 text-pink-400",
  meeting: "bg-amber-500/10 text-amber-400",
  team: "bg-emerald-500/10 text-emerald-400",
  ai: "bg-violet-500/10 text-violet-400",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState("all");

  const unreadCount = notifications.filter((item) => !item.read).length;

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "unread") return !item.read;
    if (filter === "read") return item.read;
    return true;
  });

  const markRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, read: true }))
    );
  };

  const deleteNotification = (id: number) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">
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
            disabled={unreadCount === 0}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#15151d] px-3 py-2.5 text-xs text-zinc-300 hover:bg-white/5 disabled:opacity-40"
          >
            <CheckCheck size={15} />
            Mark all read
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total notifications", value: notifications.length },
          { label: "Unread", value: unreadCount },
          { label: "Read", value: notifications.length - unreadCount },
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

        <div className="divide-y divide-white/[0.05]">
          {filteredNotifications.map((item) => {
            const Icon = iconMap[item.type];

            return (
              <div
                key={item.id}
                className={`group flex gap-3 p-4 transition hover:bg-white/[0.02] sm:gap-4 sm:px-5 ${
                  !item.read ? "bg-violet-500/[0.025]" : ""
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorMap[item.type]}`}
                >
                  <Icon size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-white">
                      {item.title}
                    </p>
                    {!item.read && (
                      <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                    )}
                  </div>

                  <p className="mt-1 text-sm leading-6 text-zinc-400">
                    {item.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <span className="flex items-center gap-1.5 text-xs text-zinc-600">
                      <Clock3 size={12} />
                      {item.time}
                    </span>

                    <Link
                      href={item.href}
                      onClick={() => markRead(item.id)}
                      className="flex items-center gap-1 text-xs font-medium text-violet-400 hover:text-violet-300"
                    >
                      View details
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>

                <div className="flex shrink-0 items-start gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                  {!item.read && (
                    <button
                      onClick={() => markRead(item.id)}
                      title="Mark as read"
                      className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-emerald-400"
                    >
                      <Check size={15} />
                    </button>
                  )}

                  <button
                    onClick={() => deleteNotification(item.id)}
                    title="Delete notification"
                    className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-red-400"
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
      </section>
    </div>
  );
}
