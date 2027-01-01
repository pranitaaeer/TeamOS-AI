
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Plus,
  CalendarDays,
  Users,
  CheckCircle2,
  Clock3,
  Search,
  X,
  Circle,
  AlertCircle,
  Loader2,
  Pencil,
} from "lucide-react";

type TaskStatus =
  | "todo"
  | "in-progress"
  | "in-review"
  | "completed";

type TaskPriority = "low" | "medium" | "high" | "urgent";

type ProjectStatus =
  | "planning"
  | "active"
  | "on-hold"
  | "completed";

type ProjectTask = {
  _id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo?: string | null;
  dueDate?: string;
  createdAt: string;
};

type Project = {
  _id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: string;
  members: string[];
  createdBy: string;
  createdAt: string;
  dueDate?: string;
  startDate?: string;
};

const statusStyles: Record<TaskStatus, string> = {
  todo: "bg-zinc-500/10 text-zinc-400",
  "in-progress": "bg-violet-500/10 text-violet-400",
  "in-review": "bg-amber-500/10 text-amber-400",
  completed: "bg-emerald-500/10 text-emerald-400",
};

const projectStatusStyles: Record<ProjectStatus, string> = {
  planning: "border-zinc-500/20 bg-zinc-500/10 text-zinc-300",
  active: "border-violet-500/20 bg-violet-500/10 text-violet-300",
  "on-hold": "border-amber-500/20 bg-amber-500/10 text-amber-300",
  completed: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
};

const priorityStyles: Record<TaskPriority, string> = {
  low: "text-zinc-400",
  medium: "text-amber-400",
  high: "text-red-400",
  urgent: "text-red-500",
};

function formatStatus(status: string) {
  switch (status) {
    case "active":
      return "In Progress";
    case "on-hold":
      return "On Hold";
    case "completed":
      return "Completed";
    default:
      return "Planning";
  }
}

function formatTaskStatus(status: TaskStatus) {
  switch (status) {
    case "in-progress":
      return "In Progress";
    case "in-review":
      return "In Review";
    case "completed":
      return "Completed";
    default:
      return "To Do";
  }
}

function formatPriority(priority: string) {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

function formatDate(date?: string) {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

async function readResponse(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  throw new Error(
    `Server returned an unexpected response (${response.status}). ${
      text.slice(0, 150) || ""
    }`
  );
}

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params.projectId;

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");

  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState("");
  const [updatingProject, setUpdatingProject] = useState(false);

  const fetchProject = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError("");

      const [projectResponse, tasksResponse] = await Promise.all([
        fetch(`/api/projects/${projectId}`),
        fetch(`/api/tasks?projectId=${projectId}`),
      ]);

      const projectData = await readResponse(projectResponse);
      const tasksData = await readResponse(tasksResponse);

      if (!projectResponse.ok) {
        throw new Error(projectData.message || "Failed to fetch project");
      }

      if (!tasksResponse.ok) {
        throw new Error(tasksData.message || "Failed to fetch project tasks");
      }

      setProject(
        projectData.project || projectData.data?.project || null
      );

      setTasks(
        tasksData.tasks || tasksData.data?.tasks || []
      );
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const completed = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "in-progress"
  ).length;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const filtered = useMemo(() => {
    return tasks.filter((task) =>
      task.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [tasks, search]);

  const updateProjectStatus = async (status: ProjectStatus) => {
    if (!project || project.status === status) return;

    const previousStatus = project.status;

    setProject((prev) => prev ? { ...prev, status } : prev);
    setUpdatingProject(true);

    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Failed to update project status");
      }

      const updatedProject = data.project || data.data?.project;

      if (updatedProject) {
        setProject(updatedProject);
      }
    } catch (err) {
      setProject((prev) =>
        prev ? { ...prev, status: previousStatus } : prev
      );

      alert(
        err instanceof Error
          ? err.message
          : "Failed to update project status"
      );
    } finally {
      setUpdatingProject(false);
    }
  };

  const addTask = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!newTask.trim()) {
      setError("Task title is required.");
      return;
    }

    try {
      setCreating(true);
      setError("");

      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId,
          title: newTask.trim(),
          priority,
          status: "todo",
        }),
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Failed to create task");
      }

      setNewTask("");
      setPriority("medium");
      setShowModal(false);

      await fetchProject();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setCreating(false);
    }
  };

  const updateTaskStatus = async (
    taskId: string,
    status: TaskStatus
  ) => {
    const previousTask = tasks.find((task) => task._id === taskId);
    if (!previousTask) return;

    setUpdatingTaskId(taskId);

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Failed to update task");
      }

      setTasks((prev) =>
        prev.map((task) =>
          task._id === taskId ? { ...task, status } : task
        )
      );
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Failed to update task"
      );
    } finally {
      setUpdatingTaskId("");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-5 w-36 animate-pulse rounded bg-white/10" />
        <div className="h-32 animate-pulse rounded-2xl bg-[#11121a]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl bg-[#11121a]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (fetchError || !project) {
    return (
      <div className="space-y-5">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to projects
        </Link>

        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
          <AlertCircle size={28} className="mx-auto text-red-400" />
          <p className="mt-3 text-sm text-red-400">
            {fetchError || "Project not found"}
          </p>
          <button
            onClick={fetchProject}
            className="mt-4 text-xs font-medium text-violet-400 hover:text-violet-300"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
      >
        <ArrowLeft size={16} />
        Back to projects
      </Link>

      {/* Project header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <p className="text-xs text-zinc-500">
            Projects / {project.name}
          </p>

          <h1 className="mt-2 text-2xl font-semibold text-white">
            {project.name}
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            {project.description || "No project description added yet."}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {/* Project status dropdown */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-zinc-500">
                Project status
              </label>

              <div className="relative">
                <select
                  value={project.status}
                  disabled={updatingProject}
                  onChange={(event) =>
                    updateProjectStatus(
                      event.target.value as ProjectStatus
                    )
                  }
                  className={`appearance-none rounded-full border py-1.5 pl-3 pr-8 text-xs font-medium outline-none transition disabled:cursor-wait disabled:opacity-60 ${
                    projectStatusStyles[project.status] ||
                    projectStatusStyles.planning
                  }`}
                >
                  <option value="planning">Planning</option>
                  <option value="active">In Progress</option>
                  <option value="on-hold">On Hold</option>
                  <option value="completed">Completed</option>
                </select>

                {updatingProject ? (
                  <Loader2
                    size={13}
                    className="absolute right-2 top-1/2 -translate-y-1/2 animate-spin"
                  />
                ) : (
                  <Pencil
                    size={12}
                    className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
                  />
                )}
              </div>
            </div>

            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
              {formatPriority(project.priority)} priority
            </span>
          </div>
        </div>

        <button
          onClick={() => {
            setError("");
            setShowModal(true);
          }}
          className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
        >
          <Plus size={17} />
          Add task
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total tasks",
            value: tasks.length,
            icon: Circle,
          },
          {
            label: "Completed",
            value: completed,
            icon: CheckCircle2,
          },
          {
            label: "In progress",
            value: inProgress,
            icon: Clock3,
          },
          {
            label: "Team members",
            value: project.members?.length || 0,
            icon: Users,
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">{stat.label}</p>
                <Icon size={18} className="text-violet-400" />
              </div>

              <p className="mt-3 text-3xl font-semibold text-white">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Project progress */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-white">
              Project progress
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Based on completed tasks
            </p>
          </div>

          <span className="text-xl font-semibold text-violet-300">
            {progress}%
          </span>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/[0.07]">
          <div
            className="h-full rounded-full bg-violet-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-zinc-500">
          <span>{completed} completed</span>
          <span>{tasks.length - completed} remaining</span>
        </div>
      </section>

      {/* Project tasks */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-white">
              Project tasks
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Manage tasks associated with this project.
            </p>
          </div>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              className="rounded-lg border border-white/10 bg-[#0b0c12] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-4 font-medium">Task</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Priority</th>
                <th className="px-5 py-4 font-medium">Assignee</th>
                <th className="px-5 py-4 font-medium">Due date</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((task) => (
                <tr
                  key={task._id}
                  className="border-t border-white/[0.05]"
                >
                  <td className="px-5 py-4">
                    <Link
                      href={`/tasks/${task._id}`}
                      className="font-medium text-white hover:text-violet-300"
                    >
                      {task.title}
                    </Link>
                  </td>

                  <td className="px-5 py-4">
                    <select
                      value={task.status}
                      disabled={updatingTaskId === task._id}
                      onChange={(event) =>
                        updateTaskStatus(
                          task._id,
                          event.target.value as TaskStatus
                        )
                      }
                      className={`rounded-lg border border-white/10 bg-[#171822] px-2 py-1.5 text-xs outline-none disabled:opacity-50 ${
                        statusStyles[task.status]
                      }`}
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="in-review">In Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>

                  <td className="px-5 py-4">
                    <span className={priorityStyles[task.priority]}>
                      {formatPriority(task.priority)}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-zinc-400">
                    {task.assignedTo || "Unassigned"}
                  </td>

                  <td className="px-5 py-4 text-zinc-400">
                    {formatDate(task.dueDate)}
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-10 text-center text-zinc-500"
                  >
                    No tasks found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Project information */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
        <h2 className="font-semibold text-white">
          Project information
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <CalendarDays className="text-violet-400" size={19} />
            <div>
              <p className="text-xs text-zinc-500">Created on</p>
              <p className="mt-1 text-sm text-white">
                {formatDate(project.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays className="text-violet-400" size={19} />
            <div>
              <p className="text-xs text-zinc-500">Project deadline</p>
              <p className="mt-1 text-sm text-white">
                {formatDate(project.dueDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Users className="text-violet-400" size={19} />
            <div>
              <p className="text-xs text-zinc-500">Project owner ID</p>
              <p className="mt-1 break-all text-sm text-white">
                {project.createdBy || "Not available"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Users className="text-violet-400" size={19} />
            <div>
              <p className="text-xs text-zinc-500">Project members</p>
              <p className="mt-1 text-sm text-white">
                {project.members?.length || 0} members
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Add task modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !creating) {
              setShowModal(false);
            }
          }}
        >
          <form
            onSubmit={addTask}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151620] p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-semibold text-white">
                Add project task
              </h2>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={creating}
                className="text-zinc-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm text-zinc-300">
              Task title
            </label>

            <input
              required
              value={newTask}
              onChange={(event) => {
                setNewTask(event.target.value);
                setError("");
              }}
              placeholder="Enter task title"
              className="mb-4 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            />

            <label className="mb-2 block text-sm text-zinc-300">
              Priority
            </label>

            <select
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as TaskPriority)
              }
              className="mb-4 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            {error && (
              <p className="mb-4 text-xs text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} />
              {creating ? "Creating..." : "Create task"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
