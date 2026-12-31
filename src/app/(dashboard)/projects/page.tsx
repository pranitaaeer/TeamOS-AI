
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  FolderKanban,
  CalendarDays,
  Users,
  CheckCircle2,
  Clock3,
  MoreHorizontal,
  X,
  ArrowUpRight,
  LayoutGrid,
  List,
} from "lucide-react";
import Link from "next/link";

type ProjectStatus =
  | "Planning"
  | "In Progress"
  | "On Hold"
  | "Completed";

type Priority = "High" | "Medium" | "Low" | "Urgent";

type Project = {
  _id: string;
  name: string;
  description: string;
  status: string;
  priority: string;
  members: string[];
  startDate?: string;
  dueDate?: string;
  createdAt: string;
};

type Workspace = {
  _id: string;
  name: string;
};

const statusStyles: Record<ProjectStatus, string> = {
  Planning: "bg-blue-500/10 text-blue-400",
  "In Progress": "bg-violet-500/10 text-violet-400",
  "On Hold": "bg-orange-500/10 text-orange-400",
  Completed: "bg-emerald-500/10 text-emerald-400",
};

const priorityStyles: Record<Priority, string> = {
  High: "bg-red-500/10 text-red-400",
  Medium: "bg-orange-500/10 text-orange-400",
  Low: "bg-zinc-500/10 text-zinc-400",
  Urgent: "bg-red-500/10 text-red-400",
};

const colors = [
  "bg-violet-500",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-pink-500",
  "bg-cyan-500",
  "bg-orange-500",
];

function formatStatus(status: string): ProjectStatus {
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

function formatPriority(priority: string): Priority {
  const value = priority?.toLowerCase();

  if (value === "urgent") return "Urgent";
  if (value === "high") return "High";
  if (value === "low") return "Low";

  return "Medium";
}

function formatDate(date?: string) {
  if (!date) return "No deadline";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [workspaceId, setWorkspaceId] = useState("");

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [deadline, setDeadline] = useState("");

  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const filters = [
    "All",
    "Planning",
    "In Progress",
    "On Hold",
    "Completed",
  ];

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setFetchError("");

      const workspaceResponse = await fetch("/api/workspaces");
      const workspaceData = await workspaceResponse.json();

      if (!workspaceResponse.ok) {
        throw new Error(
          workspaceData.message || "Failed to fetch workspaces"
        );
      }

      const workspaces: Workspace[] =
        workspaceData.workspaces ||
        workspaceData.data?.workspaces ||
        [];

      if (workspaces.length === 0) {
        setWorkspaceId("");
        setProjects([]);
        return;
      }

      const selectedWorkspaceId = workspaces[0]._id;

      setWorkspaceId(selectedWorkspaceId);

      const response = await fetch(
        `/api/projects?workspaceId=${selectedWorkspaceId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch projects");
      }

      setProjects(data.projects || data.data?.projects || []);
    } catch (err) {
      setFetchError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        (project.description || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" ||
        formatStatus(project.status) === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, activeFilter]);

  const createProject = async () => {
    if (!name.trim()) {
      setError("Project name is required.");
      return;
    }

    if (!deadline) {
      setError("Please select a deadline.");
      return;
    }

    if (!workspaceId) {
      setError("No workspace available. Create a workspace first.");
      return;
    }

    try {
      setCreating(true);
      setError("");

      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workspaceId,
          name: name.trim(),
          description: description.trim(),
          status: "planning",
          priority: priority.toLowerCase(),
          dueDate: new Date(
            `${deadline}T00:00:00`
          ).toISOString(),
          members: [],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to create project"
        );
      }

      setName("");
      setDescription("");
      setPriority("Medium");
      setDeadline("");
      setError("");
      setActiveFilter("All");
      setSearch("");
      setShowModal(false);

      await fetchProjects();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setCreating(false);
    }
  };

  const stats = [
    {
      label: "Total Projects",
      value: projects.length,
      icon: FolderKanban,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "In Progress",
      value: projects.filter(
        (project) =>
          formatStatus(project.status) === "In Progress"
      ).length,
      icon: Clock3,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Completed",
      value: projects.filter(
        (project) =>
          formatStatus(project.status) === "Completed"
      ).length,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Planning",
      value: projects.filter(
        (project) =>
          formatStatus(project.status) === "Planning"
      ).length,
      icon: CalendarDays,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
            <FolderKanban size={14} />
            Project Management
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Projects
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Organize projects, track progress and collaborate with your team.
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setShowModal(true);
          }}
          disabled={!workspaceId || loading}
          className="flex w-fit items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          Create Project
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-white/[0.07] bg-[#101117] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-500">
                  {stat.label}
                </p>

                <div className={`rounded-lg p-2 ${stat.bg}`}>
                  <Icon size={18} className={stat.color} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-semibold text-white">
                {loading ? "—" : stat.value}
              </h2>

              <p className="mt-1 text-[10px] text-zinc-600">
                Workspace projects
              </p>
            </div>
          );
        })}
      </section>

      {/* Project toolbar */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-base font-semibold text-white">
              All Projects
            </h2>

            <p className="mt-1 text-xs text-zinc-500">
              Showing {filteredProjects.length} of {projects.length} projects
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-white/[0.08] bg-[#101117] px-3 py-2.5 sm:w-[250px] sm:flex-none">
              <Search size={15} className="text-zinc-500" />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search projects..."
                className="w-full bg-transparent text-xs text-white outline-none placeholder:text-zinc-600"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={14} className="text-zinc-500" />
                </button>
              )}
            </div>

            <div className="flex rounded-lg border border-white/[0.08] bg-[#101117] p-1">
              <button
                onClick={() => setView("grid")}
                aria-label="Grid view"
                className={`rounded-md p-2 ${
                  view === "grid"
                    ? "bg-violet-500/15 text-violet-400"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                <LayoutGrid size={16} />
              </button>

              <button
                onClick={() => setView("list")}
                aria-label="List view"
                className={`rounded-md p-2 ${
                  view === "list"
                    ? "bg-violet-500/15 text-violet-400"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                activeFilter === filter
                  ? "bg-violet-500/15 text-violet-300"
                  : "border border-white/[0.07] text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-300"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-xl border border-white/[0.07] bg-[#101117]"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && fetchError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-center">
          <p className="text-sm text-red-400">
            {fetchError}
          </p>

          <button
            onClick={fetchProjects}
            className="mt-3 text-xs font-medium text-violet-400 hover:text-violet-300"
          >
            Try again
          </button>
        </div>
      )}

      {/* Projects */}
      {!loading && !fetchError && (
        <section
          className={
            view === "grid"
              ? "grid grid-cols-1 gap-5 md:grid-cols-2"
              : "flex flex-col gap-4"
          }
        >
          {filteredProjects.map((project, index) => {
            const status = formatStatus(project.status);
            const projectPriority = formatPriority(
              project.priority
            );

            return (
              <article
                key={project._id}
                className={`rounded-xl border border-white/[0.07] bg-[#101117] p-5 transition hover:border-violet-500/20 ${
                  view === "list"
                    ? "sm:flex sm:items-center sm:gap-6"
                    : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`h-10 w-1 shrink-0 rounded-full ${
                          colors[index % colors.length]
                        }`}
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {project.name}
                        </p>

                        <p className="mt-1 text-[10px] text-zinc-500">
                          Workspace project
                        </p>
                      </div>
                    </div>

                    <MoreHorizontal
                      size={19}
                      className="shrink-0 text-zinc-500"
                    />
                  </div>

                  <p className="mt-4 line-clamp-2 min-h-[36px] text-xs leading-5 text-zinc-500">
                    {project.description ||
                      "No description added yet."}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-medium ${statusStyles[status]}`}
                    >
                      {status}
                    </span>

                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-medium ${priorityStyles[projectPriority]}`}
                    >
                      {projectPriority} Priority
                    </span>
                  </div>

                  {/* Progress */}
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] text-zinc-500">
                        Project Progress
                      </span>

                      <span className="text-xs font-semibold text-zinc-300">
                        —
                      </span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]" />
                  </div>

                  {/* Footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
                    <div className="flex items-center gap-2">
                      <Users
                        size={14}
                        className="text-zinc-500"
                      />

                      <span className="text-[10px] text-zinc-500">
                        {project.members?.length || 0} members
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                      <CalendarDays size={13} />
                      {formatDate(project.dueDate)}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end">
                    <Link
                      href={`/projects/${project._id}`}
                      className="flex items-center gap-1 text-[11px] font-medium text-violet-400 hover:text-violet-300"
                    >
                      View project
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Empty state */}
      {!loading &&
        !fetchError &&
        filteredProjects.length === 0 && (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#101117] px-5 py-16 text-center">
            <FolderKanban
              size={30}
              className="mx-auto text-zinc-600"
            />

            <h3 className="mt-4 text-sm font-semibold text-white">
              No projects found
            </h3>

            <p className="mt-2 text-xs text-zinc-500">
              {projects.length === 0
                ? "Create your first project to get started."
                : "Try changing your search or status filter."}
            </p>

            <button
              onClick={() => {
                setSearch("");
                setActiveFilter("All");
              }}
              className="mt-4 text-xs font-medium text-violet-400 hover:text-violet-300"
            >
              Clear filters
            </button>
          </div>
        )}

      {/* Create project modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !creating
            ) {
              setShowModal(false);
            }
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#12131b] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Create New Project
                </h2>

                <p className="mt-1 text-xs text-zinc-500">
                  Add a new project to your workspace.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                disabled={creating}
                aria-label="Close modal"
                className="rounded-lg p-2 text-zinc-500 hover:bg-white/[0.05] hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Project name *
                </label>

                <input
                  autoFocus
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError("");
                  }}
                  placeholder="e.g. Website Redesign"
                  className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  rows={3}
                  placeholder="Describe your project..."
                  className="w-full resize-none rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Priority
                </label>

                <select
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value as Priority)
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-xs text-zinc-300 outline-none focus:border-violet-500/50"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Deadline *
                </label>

                <input
                  type="date"
                  value={deadline}
                  onChange={(event) => {
                    setDeadline(event.target.value);
                    setError("");
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-xs text-zinc-300 outline-none focus:border-violet-500/50"
                />
              </div>

              {error && (
                <p className="text-xs text-red-400">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-white/[0.06] pt-5">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setError("");
                  }}
                  disabled={creating}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-400 hover:bg-white/[0.04] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={createProject}
                  disabled={creating}
                  className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={15} />
                  {creating
                    ? "Creating..."
                    : "Create Project"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
