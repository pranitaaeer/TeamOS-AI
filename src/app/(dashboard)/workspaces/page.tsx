"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Layers3,
  Users,
  FolderKanban,
  MoreHorizontal,
  ArrowUpRight,
  X,
  Check,
} from "lucide-react";
import Link from "next/link";

type Workspace = {
  id: number;
  name: string;
  description: string;
  initials: string;
  color: string;
  members: number;
  projects: number;
  updated: string;
  role: string;
};

const initialWorkspaces: Workspace[] = [
  {
    id: 1,
    name: "Acme Studio",
    description: "Main workspace for product development and collaboration.",
    initials: "AS",
    color: "from-violet-500 to-indigo-600",
    members: 12,
    projects: 8,
    updated: "Updated 10 minutes ago",
    role: "Owner",
  },
  {
    id: 2,
    name: "Design Team",
    description: "Creative projects, design systems and UI collaboration.",
    initials: "DT",
    color: "from-pink-500 to-rose-600",
    members: 6,
    projects: 4,
    updated: "Updated 2 hours ago",
    role: "Admin",
  },
  {
    id: 3,
    name: "Marketing Hub",
    description: "Campaign planning, content and marketing operations.",
    initials: "MH",
    color: "from-orange-500 to-amber-600",
    members: 9,
    projects: 5,
    updated: "Updated yesterday",
    role: "Member",
  },
  {
    id: 4,
    name: "Development Lab",
    description: "Engineering tasks, releases and technical discussions.",
    initials: "DL",
    color: "from-cyan-500 to-blue-600",
    members: 15,
    projects: 11,
    updated: "Updated 2 days ago",
    role: "Admin",
  },
];

export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState(initialWorkspaces);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [workspaceDescription, setWorkspaceDescription] = useState("");
  const [error, setError] = useState("");

  const filters = ["All", "Owner", "Admin", "Member"];

  const filteredWorkspaces = useMemo(() => {
    return workspaces.filter((workspace) => {
      const matchesSearch =
        workspace.name.toLowerCase().includes(search.toLowerCase()) ||
        workspace.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" || workspace.role === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [workspaces, search, activeFilter]);

  const createWorkspace = () => {
    const name = workspaceName.trim();

    if (!name) {
      setError("Please enter a workspace name.");
      return;
    }

    const newWorkspace: Workspace = {
      id: Date.now(),
      name,
      description:
        workspaceDescription.trim() || "A new workspace for your team.",
      initials: name
        .split(" ")
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase(),
      color: "from-violet-500 to-purple-600",
      members: 1,
      projects: 0,
      updated: "Created just now",
      role: "Owner",
    };

    setWorkspaces((previous) => [newWorkspace, ...previous]);
    setWorkspaceName("");
    setWorkspaceDescription("");
    setError("");
    setShowModal(false);
    setActiveFilter("All");
    setSearch("");
  };

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500">
            <Layers3 size={14} />
            Workspace Management
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Workspaces
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Manage your teams, projects and collaboration spaces.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex w-fit items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500"
        >
          <Plus size={16} />
          Create Workspace
        </button>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.07] bg-[#101117] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-500">Total Workspaces</p>
            <Layers3 size={18} className="text-violet-400" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-white">
            {workspaces.length}
          </h2>
          <p className="mt-1 text-[11px] text-zinc-600">Available workspaces</p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#101117] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-500">Total Members</p>
            <Users size={18} className="text-blue-400" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-white">
            {workspaces.reduce((sum, item) => sum + item.members, 0)}
          </h2>
          <p className="mt-1 text-[11px] text-zinc-600">
            Across all workspaces
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#101117] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-500">Total Projects</p>
            <FolderKanban size={18} className="text-emerald-400" />
          </div>
          <h2 className="mt-3 text-2xl font-semibold text-white">
            {workspaces.reduce((sum, item) => sum + item.projects, 0)}
          </h2>
          <p className="mt-1 text-[11px] text-zinc-600">
            Across all workspaces
          </p>
        </div>
      </section>

      {/* Search and filters */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-white">
              Your Workspaces
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              {filteredWorkspaces.length} workspace(s) found
            </p>
          </div>

          <div className="flex w-full items-center gap-2 rounded-lg border border-white/[0.08] bg-[#101117] px-3 py-2.5 sm:max-w-[280px]">
            <Search size={16} className="shrink-0 text-zinc-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search workspaces..."
              className="w-full bg-transparent text-xs text-white outline-none placeholder:text-zinc-600"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={14} className="text-zinc-500" />
              </button>
            )}
          </div>
        </div>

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

      {/* Workspace cards */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredWorkspaces.map((workspace) => (
          <article
            key={workspace.id}
            className="group rounded-xl border border-white/[0.07] bg-[#101117] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/25 hover:bg-[#12131b]"
          >
            <div className="flex items-start justify-between">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${workspace.color} text-sm font-bold text-white shadow-lg`}
              >
                {workspace.initials}
              </div>

              <button
                aria-label={`More options for ${workspace.name}`}
                className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
              >
                <MoreHorizontal size={19} />
              </button>
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-white">
                  {workspace.name}
                </h3>
                <span className="rounded-md border border-violet-500/15 bg-violet-500/10 px-2 py-0.5 text-[9px] font-medium text-violet-300">
                  {workspace.role}
                </span>
              </div>

              <p className="mt-2 min-h-[38px] text-xs leading-5 text-zinc-500">
                {workspace.description}
              </p>
            </div>

            <div className="my-5 grid grid-cols-2 gap-3 border-y border-white/[0.06] py-4">
              <div className="flex items-center gap-2">
                <Users size={15} className="text-zinc-500" />
                <span className="text-xs text-zinc-400">
                  {workspace.members} Members
                </span>
              </div>

              <div className="flex items-center gap-2">
                <FolderKanban size={15} className="text-zinc-500" />
                <span className="text-xs text-zinc-400">
                  {workspace.projects} Projects
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] text-zinc-600">
                {workspace.updated}
              </span>

              <button className="flex items-center gap-1.5 text-xs font-medium text-violet-400 transition hover:text-violet-300">
                <Link href={`/workspaces/${workspace.id}`}>Open Workspace</Link>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </article>
        ))}
      </section>

      {/* Empty state */}
      {filteredWorkspaces.length === 0 && (
        <div className="rounded-xl border border-dashed border-white/10 bg-[#101117] px-5 py-16 text-center">
          <Search size={28} className="mx-auto text-zinc-600" />
          <h3 className="mt-4 text-sm font-semibold text-white">
            No workspaces found
          </h3>
          <p className="mt-2 text-xs text-zinc-500">
            Try a different search or filter.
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

      {/* Create workspace modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowModal(false);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#12131b] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Create Workspace
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Set up a new space for your team.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-zinc-500 hover:bg-white/[0.05] hover:text-white"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Workspace name *
                </label>
                <input
                  autoFocus
                  value={workspaceName}
                  onChange={(event) => {
                    setWorkspaceName(event.target.value);
                    setError("");
                  }}
                  placeholder="e.g. Product Team"
                  className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-zinc-300">
                  Description
                </label>
                <textarea
                  value={workspaceDescription}
                  onChange={(event) =>
                    setWorkspaceDescription(event.target.value)
                  }
                  rows={3}
                  placeholder="What is this workspace for?"
                  className="w-full resize-none rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50"
                />
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-400 hover:bg-white/[0.04]"
                >
                  Cancel
                </button>

                <button
                  onClick={createWorkspace}
                  className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
                >
                  <Check size={15} />
                  Create Workspace
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
