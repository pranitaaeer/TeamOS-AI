
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  MessageSquare,
  FolderKanban,
  UserPlus,
  FileText,
  Filter,
  CalendarDays,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type ActivityItem = {
  _id: string;
  user: string;
  action: string;
  entityType: string;
  entityId: string;
  description: string;
  createdAt: string;
};

type Workspace = {
  _id: string;
  name: string;
};

const iconMap: Record<string, typeof Activity> = {
  task: CheckCircle2,
  project: FolderKanban,
  comment: MessageSquare,
  member: UserPlus,
  document: FileText,
  meeting: CalendarDays,
  workspace: Activity,
};

const filters = [
  { label: "All activity", value: "" },
  { label: "Tasks", value: "task" },
  { label: "Projects", value: "project" },
  { label: "Team", value: "member" },
  { label: "Documents", value: "document" },
  { label: "Meetings", value: "meeting" },
  { label: "Workspace", value: "workspace" },
];

export default function ActivityPage() {
  const [workspaceId, setWorkspaceId] = useState("");
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchWorkspace() {
      try {
        const response = await fetch("/api/workspaces");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch workspace");
        }

        const workspaces: Workspace[] =
          data.workspaces || data.data?.workspaces || [];

        if (workspaces.length > 0) {
          setWorkspaceId(workspaces[0]._id);
        } else {
          setError("No workspace found. Create a workspace to view activity.");
          setLoading(false);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch workspace"
        );
        setLoading(false);
      }
    }

    fetchWorkspace();
  }, []);

  useEffect(() => {
    if (!workspaceId) return;

    async function fetchActivities() {
      try {
        setLoading(true);
        setError("");

        const query = new URLSearchParams({
          workspaceId,
          page: String(page),
          limit: "20",
        });

        if (filter) {
          query.set("entityType", filter);
        }

        const response = await fetch(`/api/activity?${query.toString()}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch activities");
        }

        const result = data.data || data;

        setActivities(result.activities || []);
        setTotal(result.pagination?.total || 0);
        setTotalPages(result.pagination?.totalPages || 1);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch activities"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchActivities();
  }, [workspaceId, filter, page]);

  function changeFilter(value: string) {
    setFilter(value);
    setPage(1);
  }

  function formatTime(date: string) {
    const difference = Date.now() - new Date(date).getTime();

    if (Number.isNaN(difference) || difference < 0) {
      return new Date(date).toLocaleString();
    }

    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minutes ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours} hours ago`;

    const days = Math.floor(hours / 24);

    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const taskUpdates = activities.filter(
    (item) => item.entityType === "task"
  ).length;

  const teamUpdates = activities.filter(
    (item) => item.entityType === "member"
  ).length;

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm text-zinc-500">Workspace / Activity</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">
          Activity
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          See what's happening across your workspace.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
          <Activity className="text-violet-400" size={20} />
          <p className="mt-4 text-3xl font-semibold text-white">
            {total}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Total activities
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
          <CheckCircle2 className="text-emerald-400" size={20} />
          <p className="mt-4 text-3xl font-semibold text-white">
            {taskUpdates}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Task updates on this page
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
          <UserPlus className="text-blue-400" size={20} />
          <p className="mt-4 text-3xl font-semibold text-white">
            {teamUpdates}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Team updates on this page
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-white">
              Recent activity
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Workspace activity history
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Filter size={15} className="text-zinc-500" />

            <select
              value={filter}
              onChange={(e) => changeFilter(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2 text-sm text-zinc-300 outline-none focus:border-violet-500"
            >
              {filters.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-52 items-center justify-center">
            <Loader2
              size={25}
              className="animate-spin text-violet-400"
            />
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        ) : activities.length === 0 ? (
          <div className="p-10 text-center">
            <Activity
              size={28}
              className="mx-auto text-zinc-600"
            />
            <p className="mt-3 text-sm text-zinc-400">
              No activities found.
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              Workspace updates will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {activities.map((item) => {
              const Icon = iconMap[item.entityType] || Activity;

              return (
                <div key={item._id} className="flex gap-4 p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-6 text-zinc-300">
                      {item.description ||
                        `${item.action} ${item.entityType}`}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {formatTime(item.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-white/[0.06] p-4">
            <p className="text-xs text-zinc-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((prev) => prev - 1)}
                disabled={page === 1}
                className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                onClick={() => setPage((prev) => prev + 1)}
                disabled={page >= totalPages}
                className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
