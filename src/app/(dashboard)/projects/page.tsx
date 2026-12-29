"use client";

import { useMemo, useState } from "react";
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

type ProjectStatus = "Planning" | "In Progress" | "Completed";
type Priority = "High" | "Medium" | "Low";

type Project = {
  id: number;
  name: string;
  description: string;
  category: string;
  status: ProjectStatus;
  priority: Priority;
  progress: number;
  completedTasks: number;
  totalTasks: number;
  members: string[];
  deadline: string;
  color: string;
};

const initialProjects: Project[] = [
  {
    id: 1,
    name: "Website Redesign",
    description: "Redesign the company website with a modern user experience.",
    category: "Design & Development",
    status: "In Progress",
    priority: "High",
    progress: 78,
    completedTasks: 18,
    totalTasks: 24,
    members: ["PA", "SJ", "AM"],
    deadline: "Jan 05, 2027",
    color: "bg-violet-500",
  },
  {
    id: 2,
    name: "Mobile Application",
    description: "Build a cross-platform mobile application for customers.",
    category: "Product Development",
    status: "In Progress",
    priority: "High",
    progress: 52,
    completedTasks: 13,
    totalTasks: 25,
    members: ["PA", "ED", "MK"],
    deadline: "Jan 15, 2027",
    color: "bg-blue-500",
  },
  {
    id: 3,
    name: "Marketing Campaign",
    description: "Plan and execute the upcoming digital marketing campaign.",
    category: "Marketing",
    status: "In Progress",
    priority: "Medium",
    progress: 90,
    completedTasks: 27,
    totalTasks: 30,
    members: ["SJ", "AM"],
    deadline: "Jan 02, 2027",
    color: "bg-emerald-500",
  },
  {
    id: 4,
    name: "Brand Identity",
    description: "Create a consistent brand identity and design guidelines.",
    category: "Branding",
    status: "Completed",
    priority: "Low",
    progress: 100,
    completedTasks: 16,
    totalTasks: 16,
    members: ["ED", "MK"],
    deadline: "Dec 20, 2026",
    color: "bg-pink-500",
  },
  {
    id: 5,
    name: "Customer Portal",
    description: "Develop a self-service portal for customer support.",
    category: "Development",
    status: "Planning",
    priority: "Medium",
    progress: 10,
    completedTasks: 1,
    totalTasks: 20,
    members: ["PA", "AM"],
    deadline: "Jan 25, 2027",
    color: "bg-cyan-500",
  },
  {
    id: 6,
    name: "Analytics Dashboard",
    description: "Build an analytics dashboard with reporting capabilities.",
    category: "Data & Analytics",
    status: "Planning",
    priority: "Low",
    progress: 0,
    completedTasks: 0,
    totalTasks: 18,
    members: ["SJ", "ED"],
    deadline: "Feb 10, 2027",
    color: "bg-orange-500",
  },
];

const statusStyles: Record<ProjectStatus, string> = {
  Planning: "bg-blue-500/10 text-blue-400",
  "In Progress": "bg-violet-500/10 text-violet-400",
  Completed: "bg-emerald-500/10 text-emerald-400",
};

const priorityStyles: Record<Priority, string> = {
  High: "bg-red-500/10 text-red-400",
  Medium: "bg-orange-500/10 text-orange-400",
  Low: "bg-zinc-500/10 text-zinc-400",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState(initialProjects);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Development");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  const filters = ["All", "Planning", "In Progress", "Completed"];

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        project.description.toLowerCase().includes(search.toLowerCase()) ||
        project.category.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" || project.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, activeFilter]);

  const createProject = () => {
    if (!name.trim()) {
      setError("Project name is required.");
      return;
    }

    if (!deadline) {
      setError("Please select a deadline.");
      return;
    }

    const newProject: Project = {
      id: Date.now(),
      name: name.trim(),
      description: description.trim() || "No description added yet.",
      category,
      status: "Planning",
      priority,
      progress: 0,
      completedTasks: 0,
      totalTasks: 0,
      members: ["PA"],
      deadline: new Date(deadline + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
      color: "bg-violet-500",
    };

    setProjects((previous) => [newProject, ...previous]);
    setName("");
    setDescription("");
    setCategory("Development");
    setPriority("Medium");
    setDeadline("");
    setError("");
    setActiveFilter("All");
    setSearch("");
    setShowModal(false);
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
      value: projects.filter((p) => p.status === "In Progress").length,
      icon: Clock3,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Completed",
      value: projects.filter((p) => p.status === "Completed").length,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Planning",
      value: projects.filter((p) => p.status === "Planning").length,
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
          onClick={() => setShowModal(true)}
          className="flex w-fit items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500"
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
                <p className="text-xs text-zinc-500">{stat.label}</p>
                <div className={`rounded-lg p-2 ${stat.bg}`}>
                  <Icon size={18} className={stat.color} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-semibold text-white">
                {stat.value}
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
            <h2 className="text-base font-semibold text-white">All Projects</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Showing {filteredProjects.length} of {projects.length} projects
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-white/[0.08] bg-[#101117] px-3 py-2.5 sm:flex-none sm:w-[250px]">
              <Search size={15} className="text-zinc-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full bg-transparent text-xs text-white outline-none placeholder:text-zinc-600"
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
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

      {/* Project cards */}
      <section
        className={
          view === "grid"
            ? "grid grid-cols-1 gap-5 md:grid-cols-2"
            : "flex flex-col gap-4"
        }
      >
        {filteredProjects.map((project) => (
          <article
            key={project.id}
            className={`rounded-xl border border-white/[0.07] bg-[#101117] p-5 transition hover:border-violet-500/20 ${
              view === "list" ? "sm:flex sm:items-center sm:gap-6" : ""
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`h-10 w-1 shrink-0 rounded-full ${project.color}`}
                  />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {project.name}
                    </p>
                    <p className="mt-1 text-[10px] text-zinc-500">
                      {project.category}
                    </p>
                  </div>
                </div>

                <MoreHorizontal size={19} className="shrink-0 text-zinc-500" />
              </div>

              <p className="mt-4 line-clamp-2 min-h-[36px] text-xs leading-5 text-zinc-500">
                {project.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md px-2 py-1 text-[10px] font-medium ${statusStyles[project.status]}`}
                >
                  {project.status}
                </span>

                <span
                  className={`rounded-md px-2 py-1 text-[10px] font-medium ${priorityStyles[project.priority]}`}
                >
                  {project.priority} Priority
                </span>
              </div>

              {/* Progress */}
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-500">
                    Project Progress
                  </span>
                  <span className="text-xs font-semibold text-zinc-300">
                    {project.progress}%
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full ${project.color} transition-all`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-zinc-500" />
                  <div className="flex -space-x-2">
                    {project.members.map((member, index) => (
                      <div
                        key={member}
                        className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#101117] bg-zinc-700 text-[9px] font-semibold text-white"
                        style={{
                          backgroundColor:
                            index === 0
                              ? "#6545b9"
                              : index === 1
                                ? "#2563a5"
                                : "#287c63",
                        }}
                      >
                        {member}
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] text-zinc-500">
                    {project.members.length} members
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
                  <CalendarDays size={13} />
                  {project.deadline}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-[10px] text-zinc-500">
                  {project.completedTasks}/{project.totalTasks} tasks completed
                </span>

                <button
                  onClick={() => {
                    alert(
                      `Project details page for "${project.name}" will be implemented next.`,
                    );
                  }}
                  className="flex items-center gap-1 text-[11px] font-medium text-violet-400 hover:text-violet-300"
                >
                  <Link href={`/projects/${project.id}`}>View project</Link>{" "}
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Empty state */}
      {filteredProjects.length === 0 && (
        <div className="rounded-xl border border-dashed border-white/10 bg-[#101117] px-5 py-16 text-center">
          <FolderKanban size={30} className="mx-auto text-zinc-600" />
          <h3 className="mt-4 text-sm font-semibold text-white">
            No projects found
          </h3>
          <p className="mt-2 text-xs text-zinc-500">
            Try changing your search or status filter.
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
            if (event.target === event.currentTarget) {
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
                  onChange={(e) => {
                    setName(e.target.value);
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
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe your project..."
                  className="w-full resize-none rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-xs text-zinc-300 outline-none focus:border-violet-500/50"
                  >
                    <option>Development</option>
                    <option>Design</option>
                    <option>Marketing</option>
                    <option>Research</option>
                    <option>Operations</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-xs text-zinc-300 outline-none focus:border-violet-500/50"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Deadline *
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => {
                    setDeadline(e.target.value);
                    setError("");
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-xs text-zinc-300 outline-none focus:border-violet-500/50"
                />
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <div className="flex justify-end gap-3 border-t border-white/[0.06] pt-5">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setError("");
                  }}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-400 hover:bg-white/[0.04]"
                >
                  Cancel
                </button>

                <button
                  onClick={createProject}
                  className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500"
                >
                  <Plus size={15} />
                  Create Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
