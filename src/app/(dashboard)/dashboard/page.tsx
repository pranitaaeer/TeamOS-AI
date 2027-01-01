
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
  Circle,
  FolderPlus,
  ChevronDown,
  Loader2,
  RefreshCw,
} from "lucide-react";

type Workspace = {
  _id: string;
  name: string;
};

type Project = {
  _id: string;
  name: string;
  description?: string;
  status?: string;
  priority?: string;
  dueDate?: string;
  members?: string[];
};

type Task = {
  _id: string;
  title: string;
  status: string;
  priority: string;
  dueDate?: string;
  project?: string | { _id: string; name?: string };
};

type Member = {
  user: string;
  role: string;
  joinedAt?: string;
};

type Activity = {
  _id: string;
  action: string;
  entityType: string;
  description?: string;
  createdAt: string;
  user?: string;
};

function getData(data: any) {
  return data?.data ?? data;
}

function getId(value: any) {
  return typeof value === "string" ? value : value?._id || "";
}

function formatRelativeTime(date?: string) {
  if (!date) return "";

  const diff = Date.now() - new Date(date).getTime();

  if (Number.isNaN(diff)) return "";

  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days} days ago`;

  return new Date(date).toLocaleDateString();
}

function formatDueDate(date?: string) {
  if (!date) return "No due date";

  const due = new Date(date);

  if (Number.isNaN(due.getTime())) return "No due date";

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (due.toDateString() === today.toDateString()) return "Today";
  if (due.toDateString() === tomorrow.toDateString()) return "Tomorrow";

  return due.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function getInitials(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
}

function SectionHeading({
  title,
  description,
  action,
  href,
}: {
  title: string;
  description?: string;
  action?: string;
  href?: string;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        {description && (
          <p className="mt-1 text-xs text-zinc-500">{description}</p>
        )}
      </div>

      {action && href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 text-xs text-violet-400 transition hover:text-violet-300"
        >
          {action} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  const [aiReport, setAiReport] = useState("");
  const [aiInsights, setAiInsights] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const workspaceResponse = await fetch("/api/workspaces");

      const workspaceData = await workspaceResponse.json();

      if (!workspaceResponse.ok) {
        throw new Error(
          workspaceData.message || "Failed to fetch workspaces"
        );
      }

      const workspaceList = getData(workspaceData)?.workspaces || [];

      if (!workspaceList.length) {
        setWorkspace(null);
        setProjects([]);
        setTasks([]);
        setMembers([]);
        setActivities([]);
        setAiReport("");
        setAiInsights([]);
        return;
      }

      const currentWorkspace = workspaceList[0];

      setWorkspace(currentWorkspace);

      const workspaceId = currentWorkspace._id;

      const [
        projectsResponse,
        tasksResponse,
        membersResponse,
        activityResponse,
      ] = await Promise.all([
        fetch(`/api/projects?workspaceId=${workspaceId}`),
        fetch(`/api/tasks?workspaceId=${workspaceId}`),
        fetch(
          `/api/workspaces/${workspaceId}/members?page=1&limit=100`
        ),
        fetch(
          `/api/activity?workspaceId=${workspaceId}&page=1&limit=5`
        ),
      ]);

      const [
        projectsData,
        tasksData,
        membersData,
        activityData,
      ] = await Promise.all([
        projectsResponse.json(),
        tasksResponse.json(),
        membersResponse.json(),
        activityResponse.json(),
      ]);

      if (!projectsResponse.ok) {
        throw new Error(
          projectsData.message || "Failed to fetch projects"
        );
      }

      if (!tasksResponse.ok) {
        throw new Error(tasksData.message || "Failed to fetch tasks");
      }

      if (!membersResponse.ok) {
        throw new Error(
          membersData.message || "Failed to fetch team members"
        );
      }

      if (!activityResponse.ok) {
        throw new Error(
          activityData.message || "Failed to fetch activities"
        );
      }

      setProjects(getData(projectsData)?.projects || []);
      setTasks(getData(tasksData)?.tasks || []);
      setMembers(getData(membersData)?.members || []);
      setActivities(getData(activityData)?.activities || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  }, []);

 
const fetchAIInsights = useCallback(async (workspaceId: string) => {
  setAiLoading(true);

  try {
    const response = await fetch("/api/assistant/insights", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ workspaceId }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to generate AI insights");
    }

    const result = getData(data);

    // Convert report object into readable text
    const report = result?.report;

    if (typeof report === "string") {
      setAiReport(report);
    } else if (report && typeof report === "object") {
      setAiReport(
        Object.entries(report)
          .map(([key, value]) => {
            const label = key.replace(/([A-Z])/g, " $1");
            const readableValue = Array.isArray(value)
              ? value.length
              : value ?? 0;

            return `${label}: ${readableValue}`;
          })
          .join("\n")
      );
    } else {
      setAiReport("");
    }

    // Convert insights into an array for rendering
    const insights = result?.insights;

    if (Array.isArray(insights)) {
      setAiInsights(insights);
    } else if (insights && typeof insights === "object") {
      setAiInsights(
        Object.entries(insights).map(([key, value]) => ({
          message: `${key.replace(/([A-Z])/g, " $1")}: ${
            Array.isArray(value) ? value.length : value ?? 0
          }`,
        }))
      );
    } else {
      setAiInsights([]);
    }
  } catch (error) {
    console.error("AI Insights Error:", error);
    setAiReport("");
    setAiInsights([]);
  } finally {
    setAiLoading(false);
  }
}, []);


  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    if (workspace?._id) {
      fetchAIInsights(workspace._id);
    }
  }, [workspace?._id, fetchAIInsights]);

  const handleLogout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  const userName = session?.user?.name || "there";

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  );

  const activeTasks = tasks.filter(
    (task) => task.status !== "completed"
  );

  const projectColors = [
    "bg-violet-500",
    "bg-blue-500",
    "bg-emerald-500",
    "bg-orange-500",
  ];

  const activeProjects = projects.filter(
    (project) => project.status === "active"
  );

  const projectProgress = (projectId: string) => {
    const projectTasks = tasks.filter(
      (task) => getId(task.project) === projectId
    );

    if (!projectTasks.length) return 0;

    const completed = projectTasks.filter(
      (task) => task.status === "completed"
    ).length;

    return Math.round((completed / projectTasks.length) * 100);
  };

  const upcomingTasks = [...activeTasks]
    .sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      return new Date(a.dueDate).getTime() -
        new Date(b.dueDate).getTime();
    })
    .slice(0, 5);

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      change: `${activeProjects.length} active projects`,
      icon: FolderKanban,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      title: "Active Tasks",
      value: activeTasks.length,
      change: `${completedTasks.length} completed`,
      icon: ListTodo,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Team Members",
      value: members.length,
      change: "Workspace members",
      icon: Users,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Completed Tasks",
      value: completedTasks.length,
      change: "Total completed",
      icon: CheckCircle2,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ];

  const activityColors = [
    "bg-pink-500/20 text-pink-300",
    "bg-blue-500/20 text-blue-300",
    "bg-emerald-500/20 text-emerald-300",
    "bg-orange-500/20 text-orange-300",
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-medium text-violet-400">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            }).toUpperCase()}
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {getGreeting()}, {userName} <span>✦</span>
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            {workspace
              ? `Here's what's happening in ${workspace.name} today.`
              : "Create a workspace to get started with your team."}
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
              className={`transition-transform ${
                createMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {createMenuOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-52 overflow-hidden rounded-xl border border-white/10 bg-[#171821] p-1.5 shadow-xl">
              <Link
                href="/projects"
                onClick={() => setCreateMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
              >
                <FolderKanban size={16} className="text-violet-400" />
                New Project
              </Link>

              <Link
                href="/tasks"
                onClick={() => setCreateMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
              >
                <ListTodo size={16} className="text-blue-400" />
                New Task
              </Link>

              <Link
                href="/meetings"
                onClick={() => setCreateMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
              >
                <CalendarDays size={16} className="text-emerald-400" />
                New Meeting
              </Link>

              <Link
                href="/workspaces/new"
                onClick={() => setCreateMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
              >
                <FolderPlus size={16} className="text-orange-400" />
                New Workspace
              </Link>
            </div>
          )}
        </div>
      </section>

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-400">{error}</p>

          <button
            onClick={fetchDashboard}
            className="flex items-center gap-2 text-xs text-zinc-300 hover:text-white"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {!loading && !workspace && (
        <div className="rounded-xl border border-white/[0.07] bg-[#101117] p-8 text-center">
          <FolderPlus
            size={30}
            className="mx-auto mb-4 text-violet-400"
          />
          <h2 className="text-lg font-semibold text-white">
            No workspace yet
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            Create your first workspace to manage projects and tasks.
          </p>
          <Link
            href="/workspaces/new"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
          >
            <Plus size={16} />
            Create workspace
          </Link>
        </div>
      )}

      {workspace && (
        <>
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

                  <p className="mt-5 text-sm text-zinc-500">
                    {stat.title}
                  </p>

                  <div className="mt-1 flex items-end justify-between gap-2">
                    <h3 className="text-2xl font-semibold text-white">
                      {loading ? "—" : stat.value}
                    </h3>

                    <span className="mb-1 flex items-center gap-1 text-[10px] text-zinc-500">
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
                href="/projects"
              />

              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="animate-spin text-violet-400" />
                </div>
              ) : projects.length === 0 ? (
                <p className="py-8 text-center text-sm text-zinc-500">
                  No projects created yet.
                </p>
              ) : (
                <div className="space-y-6">
                  {projects
                    .filter((project) => project.status !== "completed")
                    .slice(0, 4)
                    .map((project, index) => {
                      const progress = projectProgress(project._id);
                      const color = projectColors[index % projectColors.length];

                      const projectTaskCount = tasks.filter(
                        (task) => getId(task.project) === project._id
                      ).length;

                      const completedCount = tasks.filter(
                        (task) =>
                          getId(task.project) === project._id &&
                          task.status === "completed"
                      ).length;

                      return (
                        <Link
                          href={`/projects/${project._id}`}
                          key={project._id}
                          className="block"
                        >
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}/15 text-xs font-semibold text-white`}
                              >
                                {getInitials(project.name)}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-zinc-200">
                                  {project.name}
                                </p>
                                <p className="mt-1 text-[11px] text-zinc-500">
                                  {project.description || project.status || "Project"}
                                </p>
                              </div>
                            </div>

                            <span className="shrink-0 text-xs font-semibold text-zinc-300">
                              {progress}%
                            </span>
                          </div>

                          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className={`h-full rounded-full ${color}`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>

                          <p className="mt-2 text-[10px] text-zinc-500">
                            {completedCount}/{projectTaskCount} tasks completed
                          </p>
                        </Link>
                      );
                    })}
                </div>
              )}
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

                {aiLoading ? (
                  <div className="flex items-center gap-2 py-8 text-xs text-zinc-400">
                    <Loader2 size={16} className="animate-spin text-violet-400" />
                    Generating workspace insights...
                  </div>
                ) : aiReport ? (
                  <>
                    <p className="text-sm font-medium leading-relaxed text-white">
                      {aiReport}
                    </p>

                    {aiInsights.length > 0 && (
                      <div className="mt-5 space-y-3">
                        {aiInsights.slice(0, 3).map((insight, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] p-3"
                          >
                            <AlertCircle
                              size={15}
                              className="mt-0.5 shrink-0 text-orange-400"
                            />
                            <p className="text-xs leading-5 text-zinc-300">
                              {typeof insight === "string"
                                ? insight
                                : insight.message || insight.description || JSON.stringify(insight)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-5">
                    <p className="text-sm font-medium text-white">
                      Your workspace insights will appear here.
                    </p>
                    <p className="mt-2 text-xs leading-6 text-zinc-400">
                      AI insights are currently unavailable. You can still
                      view your projects and tasks below.
                    </p>
                  </div>
                )}

                <Link
                  href="/assistant"
                  className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-violet-400 hover:text-violet-300"
                >
                  Open AI Assistant <ArrowUpRight size={14} />
                </Link>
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
                href="/tasks"
              />

              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="animate-spin text-violet-400" />
                </div>
              ) : upcomingTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-zinc-500">
                  No pending tasks.
                </p>
              ) : (
                <div className="space-y-1">
                  {upcomingTasks.map((task) => {
                    const project = projects.find(
                      (item) => item._id === getId(task.project)
                    );

                    return (
                      <Link
                        href={`/tasks/${task._id}`}
                        key={task._id}
                        className="flex flex-col gap-3 rounded-lg px-3 py-4 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-3">
                          <Circle
                            size={17}
                            className="mt-0.5 text-zinc-600"
                          />

                          <div>
                            <p className="text-sm font-medium text-zinc-200">
                              {task.title}
                            </p>
                            <p className="mt-1 text-[11px] text-zinc-500">
                              {project?.name || "Project"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pl-7 sm:pl-0">
                          <span
                            className={`rounded-md px-2 py-1 text-[10px] ${
                              task.priority === "urgent" ||
                              task.priority === "high"
                                ? "bg-red-500/10 text-red-400"
                                : task.priority === "medium"
                                  ? "bg-orange-500/10 text-orange-400"
                                  : "bg-blue-500/10 text-blue-400"
                            }`}
                          >
                            {task.priority}
                          </span>

                          <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                            <Clock3 size={12} />
                            {formatDueDate(task.dueDate)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Activity */}
            <div className="rounded-xl border border-white/[0.07] bg-[#101117] p-5">
              <SectionHeading
                title="Recent Activity"
                description="Latest updates from your team"
                action="View activity"
                href="/activity"
              />

              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="animate-spin text-violet-400" />
                </div>
              ) : activities.length === 0 ? (
                <p className="py-8 text-center text-sm text-zinc-500">
                  No recent activity.
                </p>
              ) : (
                <div className="space-y-5">
                  {activities.slice(0, 5).map((activity, index) => (
                    <div key={activity._id} className="flex gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                          activityColors[index % activityColors.length]
                        }`}
                      >
                        {getInitials(activity.user || "Team")}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs leading-5 text-zinc-400">
                          <span className="font-semibold text-zinc-200">
                            Team member
                          </span>{" "}
                          {activity.description ||
                            `${activity.action} ${activity.entityType}`}
                        </p>

                        <p className="mt-1 text-[10px] text-zinc-600">
                          {formatRelativeTime(activity.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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

            <Link
              href="/meetings"
              className="flex items-center gap-2 text-xs font-medium text-violet-400 transition hover:text-violet-300"
            >
              Explore workspace <ArrowUpRight size={15} />
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
