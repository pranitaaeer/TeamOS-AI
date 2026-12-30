'use client'

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FolderKanban,
  ListTodo,
  Sparkles,
  TrendingUp,
  Users,
  AlertCircle,
  MoreHorizontal,
  Plus,
  CalendarDays,
  Activity,
  Circle,
  FolderPlus,
  ChevronDown,
} from "lucide-react";

import Link from "next/link";
import { useState } from "react";

const stats = [
  {
    title: "Total Projects",
    value: "12",
    change: "+2 this month",
    icon: FolderKanban,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    title: "Active Tasks",
    value: "48",
    change: "12 completed this week",
    icon: ListTodo,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "Team Members",
    value: "08",
    change: "2 active today",
    icon: Users,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    title: "Completed Tasks",
    value: "126",
    change: "+18% this month",
    icon: CheckCircle2,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
];

const projects = [
  {
    name: "Website Redesign",
    category: "Design & Development",
    progress: 78,
    tasks: "18/24 tasks",
    color: "bg-violet-500",
    initials: "WR",
  },
  {
    name: "Mobile Application",
    category: "Product Development",
    progress: 52,
    tasks: "13/25 tasks",
    color: "bg-blue-500",
    initials: "MA",
  },
  {
    name: "Marketing Campaign",
    category: "Marketing",
    progress: 90,
    tasks: "27/30 tasks",
    color: "bg-emerald-500",
    initials: "MC",
  },
];

const tasks = [
  {
    title: "Finalize homepage design",
    project: "Website Redesign",
    date: "Today",
    priority: "High",
    status: "In Progress",
  },
  {
    title: "Implement authentication",
    project: "Mobile Application",
    date: "Tomorrow",
    priority: "Medium",
    status: "To Do",
  },
  {
    title: "Review campaign analytics",
    project: "Marketing Campaign",
    date: "Jan 02",
    priority: "Low",
    status: "In Review",
  },
];

const activities = [
  {
    name: "Sarah Johnson",
    action: "completed a task",
    target: "Update dashboard UI",
    time: "12 minutes ago",
    initials: "SJ",
    color: "bg-pink-500/20 text-pink-300",
  },
  {
    name: "Alex Morgan",
    action: "created a new project",
    target: "Mobile Application",
    time: "1 hour ago",
    initials: "AM",
    color: "bg-blue-500/20 text-blue-300",
  },
  {
    name: "Emily Davis",
    action: "commented on",
    target: "Homepage Design",
    time: "3 hours ago",
    initials: "ED",
    color: "bg-emerald-500/20 text-emerald-300",
  },
];

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: string;
}) {

  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        {description && (
          <p className="mt-1 text-xs text-zinc-500">{description}</p>
        )}
      </div>
      {action && (
        <button className="flex items-center gap-1 text-xs text-violet-400 transition hover:text-violet-300">
          {action} <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}

export default function DashboardPage() {

const router = useRouter();
const [createMenuOpen, setCreateMenuOpen] = useState(false);

const handleLogout = async () => {
  await authClient.signOut();
  router.replace("/login");
  router.refresh();
};

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-medium text-violet-400">
            MONDAY, DECEMBER 30, 2026
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Good morning, Pranita <span>✦</span>
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Here's what's happening across your workspace today.
          </p>
        </div>

        
<div className="relative">
  <button
    onClick={() => setCreateMenuOpen((prev) => !prev)}
    className="flex w-fit items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500"
  >
    <Plus size={16} />
    Create New
    <ChevronDown
      size={14}
      className={`transition-transform ${createMenuOpen ? "rotate-180" : ""}`}
    />
  </button>

  {createMenuOpen && (
    <div className="absolute right-0 top-full z-30 mt-2 w-52 overflow-hidden rounded-xl border border-white/10 bg-[#171821] p-1.5 shadow-xl">
      <Link
        href="/projects"
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
      >
        <FolderKanban size={16} className="text-violet-400" />
        New Project
      </Link>

      <Link
        href="/tasks"
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
      >
        <ListTodo size={16} className="text-blue-400" />
        New Task
      </Link>

      <Link
        href="/meetings"
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
      >
        <CalendarDays size={16} className="text-emerald-400" />
        New Meeting
      </Link>

      <Link
        href="/workspaces/new"
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
      >
        <FolderPlus size={16} className="text-orange-400" />
        New Workspace
      </Link>
    </div>
  )}
</div>

      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-white/[0.07] bg-[#101117] p-5 transition hover:border-violet-500/20"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-lg p-2.5 ${stat.bg}`}>
                  <Icon size={19} className={stat.color} />
                </div>
                <MoreHorizontal size={19} className="text-zinc-600" />
              </div>

              <p className="mt-5 text-sm text-zinc-500">{stat.title}</p>
              <div className="mt-1 flex items-end justify-between gap-2">
                <h3 className="text-2xl font-semibold text-white">
                  {stat.value}
                </h3>
                <span className="mb-1 flex items-center gap-1 text-[10px] text-emerald-400">
                  <TrendingUp size={12} />
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Main grid */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
        {/* Projects */}
        <div className="rounded-xl border border-white/[0.07] bg-[#101117] p-5">
          <SectionHeading
            title="Active Projects"
            description="Track progress across your workspace"
            action="View all"
          />

          <div className="space-y-6">
            {projects.map((project) => (
              <div key={project.name}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${project.color}/15 text-xs font-semibold text-white`}
                    >
                      {project.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-200">
                        {project.name}
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-500">
                        {project.category}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 text-xs font-semibold text-zinc-300">
                    {project.progress}%
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full ${project.color}`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>

                <p className="mt-2 text-[10px] text-zinc-500">
                  {project.tasks}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className="relative overflow-hidden rounded-xl border border-violet-500/20 bg-gradient-to-br from-[#171329] to-[#101117] p-5">
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative">
            <div className="mb-5 flex items-center gap-2">
              <div className="rounded-lg bg-violet-500/15 p-2">
                <Sparkles size={18} className="text-violet-400" />
              </div>
              <span className="text-sm font-semibold text-white">
                AI Workspace Insights
              </span>
            </div>

            <p className="text-lg font-semibold leading-relaxed text-white">
              Your workspace is making great progress!
            </p>

            <p className="mt-2 text-xs leading-6 text-zinc-400">
              Based on the current sample project data, your team has several
              active tasks approaching their deadlines.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-start gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] p-3">
                <AlertCircle size={15} className="mt-0.5 shrink-0 text-orange-400" />
                <p className="text-xs leading-5 text-zinc-300">
                  3 tasks are marked as high priority.
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] p-3">
                <TrendingUp size={15} className="mt-0.5 shrink-0 text-emerald-400" />
                <p className="text-xs leading-5 text-zinc-300">
                  Marketing Campaign has reached 90% progress.
                </p>
              </div>
            </div>

            <p className="mt-4 text-[10px] text-violet-400/70">
              Sample insights · AI integration coming later
            </p>
          </div>
        </div>
      </section>

      {/* Tasks and Activity */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
        {/* Tasks */}
        <div className="rounded-xl border border-white/[0.07] bg-[#101117] p-5">
          <SectionHeading
            title="Upcoming Tasks"
            description="Tasks that need your attention"
            action="View all tasks"
          />

          <div className="space-y-1">
            {tasks.map((task) => (
              <div
                key={task.title}
                className="flex flex-col gap-3 rounded-lg px-3 py-4 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <Circle size={17} className="mt-0.5 text-zinc-600" />
                  <div>
                    <p className="text-sm font-medium text-zinc-200">
                      {task.title}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-500">
                      {task.project}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-7 sm:pl-0">
                  <span
                    className={`rounded-md px-2 py-1 text-[10px] ${
                      task.priority === "High"
                        ? "bg-red-500/10 text-red-400"
                        : task.priority === "Medium"
                          ? "bg-orange-500/10 text-orange-400"
                          : "bg-blue-500/10 text-blue-400"
                    }`}
                  >
                    {task.priority}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                    <Clock3 size={12} />
                    {task.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity */}
        <div className="rounded-xl border border-white/[0.07] bg-[#101117] p-5">
          <SectionHeading
            title="Recent Activity"
            description="Latest updates from your team"
            action="View activity"
          />

          <div className="space-y-5">
            {activities.map((activity) => (
              <div key={activity.name + activity.target} className="flex gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${activity.color}`}
                >
                  {activity.initials}
                </div>

                <div className="min-w-0">
                  <p className="text-xs leading-5 text-zinc-400">
                    <span className="font-semibold text-zinc-200">
                      {activity.name}
                    </span>{" "}
                    {activity.action}{" "}
                    <span className="font-medium text-violet-300">
                      {activity.target}
                    </span>
                  </p>
                  <p className="mt-1 text-[10px] text-zinc-600">
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom banner */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#101117] p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-violet-500/10 p-3">
            <CalendarDays size={20} className="text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Keep your team in sync
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              Manage meetings, updates and team collaboration in one place.
            </p>
          </div>
        </div>

        <button className="flex items-center gap-2 text-xs font-medium text-violet-400 transition hover:text-violet-300">
          Explore workspace <ArrowUpRight size={15} />
        </button>
      </section>
    </div>
  );
}
