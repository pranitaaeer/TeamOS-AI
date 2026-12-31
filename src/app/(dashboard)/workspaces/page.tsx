
"use client";

import { useEffect, useMemo, useState } from "react";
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
  _id: string;
  name: string;
  description: string;
  role: "owner" | "admin" | "member";
  members: number;
  projects: number;
  createdAt: string;
  updatedAt: string;
};

const colors = [
  "from-violet-500 to-indigo-600",
  "from-pink-500 to-rose-600",
  "from-orange-500 to-amber-600",
  "from-cyan-500 to-blue-600",
];

export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [workspaceDescription, setWorkspaceDescription] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const filters = ["All", "Owner", "Admin", "Member"];

  const fetchWorkspaces = async () => {
  try {
    setLoading(true);
    setFetchError("");

    const response = await fetch("/api/workspaces", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch workspaces");
    }

    setWorkspaces(data.workspaces || []);
  } catch (err) {
    setFetchError(
      err instanceof Error ? err.message : "Something went wrong"
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const filteredWorkspaces = useMemo(() => {
    return workspaces.filter((workspace) => {
      const matchesSearch =
        workspace.name.toLowerCase().includes(search.toLowerCase()) ||
        (workspace.description || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" ||
        workspace.role.toLowerCase() === activeFilter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [workspaces, search, activeFilter]);

  const createWorkspace = async () => {
  const name = workspaceName.trim();

  if (!name) {
    setError("Please enter a workspace name.");
    return;
  }

  try {
    setCreating(true);
    setError("");

    const response = await fetch("/api/workspaces", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        description: workspaceDescription.trim(),
        type: "team",
        visibility: "private",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create workspace");
    }

    setWorkspaceName("");
    setWorkspaceDescription("");
    setShowModal(false);
    setActiveFilter("All");
    setSearch("");

    await fetchWorkspaces();
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Something went wrong"
    );
  } finally {
    setCreating(false);
  }
};

  const getInitials = (name: string) =>
    name
      .split(" ")
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();

  const getUpdatedText = (date: string) => {
    const difference = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) return "Updated just now";
    if (minutes < 60) return `Updated ${minutes} minutes ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Updated ${hours} hours ago`;

    const days = Math.floor(hours / 24);
    if (days === 1) return "Updated yesterday";

    return `Updated ${days} days ago`;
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
          onClick={() => {
            setError("");
            setShowModal(true);
          }}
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
          <p className="mt-1 text-[11px] text-zinc-600">
            Available workspaces
          </p>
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
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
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

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-xl border border-white/[0.07] bg-[#101117]"
            />
          ))}
        </div>
      )}

      {/* Fetch error */}
      {!loading && fetchError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-center">
          <p className="text-sm text-red-400">{fetchError}</p>
          <button
            onClick={fetchWorkspaces}
            className="mt-3 text-xs font-medium text-violet-400 hover:text-violet-300"
          >
            Try again
          </button>
        </div>
      )}

      {/* Workspace cards */}
      {!loading && !fetchError && (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredWorkspaces.map((workspace, index) => (
            <article
              key={workspace._id}
              className="group rounded-xl border border-white/[0.07] bg-[#101117] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/25 hover:bg-[#12131b]"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${
                    colors[index % colors.length]
                  } text-sm font-bold text-white shadow-lg`}
                >
                  {getInitials(workspace.name)}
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
                  <span className="rounded-md border border-violet-500/15 bg-violet-500/10 px-2 py-0.5 text-[9px] font-medium capitalize text-violet-300">
                    {workspace.role}
                  </span>
                </div>

                <p className="mt-2 min-h-[38px] text-xs leading-5 text-zinc-500">
                  {workspace.description || "No description provided."}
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
                  {getUpdatedText(workspace.updatedAt)}
                </span>

                <Link
                  href={`/workspaces/${workspace._id}`}
                  className="flex items-center gap-1.5 text-xs font-medium text-violet-400 transition hover:text-violet-300"
                >
                  Open Workspace
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Empty state */}
      {!loading && !fetchError && filteredWorkspaces.length === 0 && (
        <div className="rounded-xl border border-dashed border-white/10 bg-[#101117] px-5 py-16 text-center">
          <Search size={28} className="mx-auto text-zinc-600" />
          <h3 className="mt-4 text-sm font-semibold text-white">
            No workspaces found
          </h3>
          <p className="mt-2 text-xs text-zinc-500">
            {workspaces.length === 0
              ? "Create your first workspace to get started."
              : "Try a different search or filter."}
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
            if (event.target === event.currentTarget && !creating) {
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
                disabled={creating}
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

              {error && (
                <p className="text-xs text-red-400">{error}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  disabled={creating}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-400 hover:bg-white/[0.04] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={createWorkspace}
                  disabled={creating}
                  className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Check size={15} />
                  {creating ? "Creating..." : "Create Workspace"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
