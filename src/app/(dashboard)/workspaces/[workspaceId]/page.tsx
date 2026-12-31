
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Settings2,
  Users,
  FolderKanban,
  CheckCircle2,
  Clock3,
  Plus,
  MoreHorizontal,
  Activity,
  ArrowUpRight,
  Loader2,
} from "lucide-react";

type Workspace = {
  _id: string;
  name: string;
  description?: string;
  type?: string;
  visibility?: string;
  createdAt: string;
  updatedAt: string;
};

type Project = {
  _id: string;
  name: string;
  description?: string;
  status: string;
  priority: string;
};

type Task = {
  _id: string;
  title: string;
  status: string;
  project: string | { _id: string };
};

type Member = {
  user: string | { _id: string };
  role: string;
  joinedAt?: string;
};

type ActivityItem = {
  _id: string;
  action: string;
  entityType: string;
  description?: string;
  createdAt: string;
  user?: string;
};

const projectColors = [
  "bg-violet-500",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-pink-500",
];

export default function WorkspaceDetailPage() {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = params.workspaceId;

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchWorkspaceData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        workspaceResponse,
        projectsResponse,
        tasksResponse,
        membersResponse,
        activityResponse,
      ] = await Promise.all([
        fetch(`/api/workspaces/${workspaceId}`, {
          cache: "no-store",
        }),
        fetch(`/api/projects?workspaceId=${workspaceId}`, {
          cache: "no-store",
        }),
        fetch(`/api/tasks?workspaceId=${workspaceId}`, {
          cache: "no-store",
        }),
        fetch(
          `/api/workspaces/${workspaceId}/members?page=1&limit=20`,
          { cache: "no-store" }
        ),
        fetch(
          `/api/activity?workspaceId=${workspaceId}&page=1&limit=5`,
          { cache: "no-store" }
        ),
      ]);

      const [
        workspaceData,
        projectsData,
        tasksData,
        membersData,
        activityData,
      ] = await Promise.all([
        workspaceResponse.json(),
        projectsResponse.json(),
        tasksResponse.json(),
        membersResponse.json(),
        activityResponse.json(),
      ]);

      if (!workspaceResponse.ok) {
        throw new Error(
          workspaceData.message || "Failed to fetch workspace"
        );
      }

      if (!projectsResponse.ok) {
        throw new Error(
          projectsData.message || "Failed to fetch projects"
        );
      }

      if (!tasksResponse.ok) {
        throw new Error(
          tasksData.message || "Failed to fetch tasks"
        );
      }

      if (!membersResponse.ok) {
        throw new Error(
          membersData.message || "Failed to fetch members"
        );
      }

      if (!activityResponse.ok) {
        throw new Error(
          activityData.message || "Failed to fetch activity"
        );
      }

      const projectResult = projectsData.data ?? projectsData;
      const taskResult = tasksData.data ?? tasksData;
      const memberResult = membersData.data ?? membersData;
      const activityResult = activityData.data ?? activityData;

      setWorkspace(workspaceData.workspace);
      setProjects(projectResult.projects || []);
      setTasks(taskResult.tasks || []);
      setMembers(memberResult.members || []);
      setActivities(activityResult.activities || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    fetchWorkspaceData();
  }, [fetchWorkspaceData]);

  const completedTasks = useMemo(
    () => tasks.filter((task) => task.status === "completed").length,
    [tasks]
  );

  const pendingTasks = useMemo(
    () => tasks.filter((task) => task.status !== "completed").length,
    [tasks]
  );

  const getProjectProgress = (projectId: string) => {
    const projectTasks = tasks.filter((task) => {
      const taskProject =
        typeof task.project === "string"
          ? task.project
          : task.project?._id;

      return taskProject === projectId;
    });

    if (projectTasks.length === 0) return 0;

    const completed = projectTasks.filter(
      (task) => task.status === "completed"
    ).length;

    return Math.round((completed / projectTasks.length) * 100);
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      planning: "Planning",
      active: "In Progress",
      "on-hold": "On Hold",
      completed: "Completed",
    };

    return labels[status] || status;
  };

  const getInitials = (value: string) =>
    value.slice(0, 2).toUpperCase();

  const getRelativeTime = (date: string) => {
    const difference = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minutes ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;

    const days = Math.floor(hours / 24);
    if (days === 1) return "Yesterday";

    return `${days} days ago`;
  };

  const stats = [
    {
      label: "Team members",
      value: members.length,
      icon: Users,
    },
    {
      label: "Total projects",
      value: projects.length,
      icon: FolderKanban,
    },
    {
      label: "Completed tasks",
      value: completedTasks,
      icon: CheckCircle2,
    },
    {
      label: "Pending tasks",
      value: pendingTasks,
      icon: Clock3,
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-violet-400" size={28} />
      </div>
    );
  }

  if (error || !workspace) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-[#11121a] p-8 text-center">
        <p className="text-sm text-red-400">
          {error || "Workspace not found"}
        </p>

        <button
          onClick={fetchWorkspaceData}
          className="mt-4 text-sm text-violet-400 hover:text-violet-300"
        >
          Try again
        </button>

        <div>
          <Link
            href="/workspaces"
            className="mt-3 inline-block text-xs text-zinc-500 hover:text-white"
          >
            Back to workspaces
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <Link
        href="/workspaces"
        className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to workspaces
      </Link>

      {/* Workspace heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs text-zinc-500">
            <span>Workspaces</span>
            <span>/</span>
            <span>{workspace.name}</span>
          </div>

          <h1 className="text-2xl font-semibold text-white">
            {workspace.name}
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            {workspace.description || "No description provided."}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {workspace.type && (
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] capitalize text-zinc-400">
                {workspace.type}
              </span>
            )}

            {workspace.visibility && (
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] capitalize text-zinc-400">
                {workspace.visibility}
              </span>
            )}
          </div>
        </div>

        <Link
          href="/settings"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/5"
        >
          <Settings2 size={16} />
          Workspace settings
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">
                  {item.label}
                </p>
                <Icon size={19} className="text-violet-400" />
              </div>

              <p className="mt-3 text-3xl font-semibold text-white">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Projects and members */}
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
          <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
            <div>
              <h2 className="font-semibold text-white">
                Workspace projects
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Projects inside this workspace
              </p>
            </div>

            <Link
              href="/projects"
              className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
            >
              All projects
              <ArrowUpRight size={14} />
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="p-8 text-center">
              <FolderKanban
                size={25}
                className="mx-auto text-zinc-600"
              />
              <p className="mt-3 text-sm text-zinc-400">
                No projects in this workspace yet.
              </p>
              <Link
                href="/projects"
                className="mt-3 inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
              >
                <Plus size={14} />
                Create project
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {projects.map((project, index) => {
                const progress = getProjectProgress(project._id);

                return (
                  <Link
                    key={project._id}
                    href={`/projects/${project._id}`}
                    className="block p-5 transition hover:bg-white/[0.025]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-medium text-white">
                          {project.name}
                        </h3>

                        <p className="mt-1 text-xs text-zinc-500">
                          {project.description ||
                            "No description provided."}
                        </p>
                      </div>

                      <MoreHorizontal
                        size={18}
                        className="shrink-0 text-zinc-500"
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs">
                      <span className="text-zinc-400">
                        Progress
                      </span>
                      <span className="text-zinc-300">
                        {progress}%
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className={`h-full rounded-full ${
                          project.status === "completed"
                            ? "bg-emerald-500"
                            : projectColors[index % projectColors.length]
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs capitalize text-zinc-500">
                      {getStatusLabel(project.status)}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Members */}
        <section className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
          <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
            <div>
              <h2 className="font-semibold text-white">
                Team members
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                People in this workspace
              </p>
            </div>

            <Link
              href="/team"
              className="text-xs text-violet-400 hover:text-violet-300"
            >
              View all
            </Link>
          </div>

          {members.length === 0 ? (
            <p className="p-6 text-center text-xs text-zinc-500">
              No active members found.
            </p>
          ) : (
            <div className="space-y-4 p-5">
              {members.map((member) => {
                const userId =
                  typeof member.user === "string"
                    ? member.user
                    : member.user?._id || "";

                return (
                  <div
                    key={userId}
                    className="flex items-center gap-3"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-300">
                      {getInitials(userId)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white">
                        Team member
                      </p>
                      <p className="mt-1 text-xs capitalize text-zinc-500">
                        {member.role}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="border-t border-white/[0.06] p-5">
            <Link
              href="/team"
              className="flex items-center justify-center gap-2 rounded-lg border border-white/10 py-2.5 text-sm text-zinc-300 hover:bg-white/5"
            >
              <Plus size={16} />
              Manage members
            </Link>
          </div>
        </section>
      </div>

      {/* Workspace activity */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
        <div className="flex items-center gap-2">
          <Activity size={18} className="text-violet-400" />
          <h2 className="font-semibold text-white">
            Workspace activity
          </h2>
        </div>

        {activities.length === 0 ? (
          <p className="mt-5 text-sm text-zinc-500">
            No recent activity found.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {activities.map((item) => (
              <div
                key={item._id}
                className="flex flex-wrap justify-between gap-2 border-b border-white/[0.05] pb-4 last:border-0 last:pb-0"
              >
                <p className="text-sm text-zinc-300">
                  {item.description ||
                    `${item.action} ${item.entityType}`}
                </p>

                <span className="text-xs text-zinc-500">
                  {getRelativeTime(item.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
