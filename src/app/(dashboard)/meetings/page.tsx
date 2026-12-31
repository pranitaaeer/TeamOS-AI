
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Plus,
  Clock3,
  Video,
  Search,
  X,
  Users,
  FileText,
} from "lucide-react";

type Meeting = {
  _id: string;
  title: string;
  description?: string;
  startAt: string;
  endAt: string;
  meetingLink?: string;
  participants: string[];
  status: "scheduled" | "completed" | "cancelled";
  createdAt: string;
};

type Workspace = {
  _id: string;
  name: string;
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDuration(startAt: string, endAt: string) {
  const minutes = Math.round(
    (new Date(endAt).getTime() - new Date(startAt).getTime()) / 60000
  );

  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`;
}

function getMeetingStatus(status: Meeting["status"]) {
  if (status === "completed") return "Completed";
  if (status === "cancelled") return "Cancelled";

  return "Upcoming";
}

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [workspaceId, setWorkspaceId] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const fetchMeetings = useCallback(async (id: string) => {
    try {
      const response = await fetch(
        `/api/meetings?workspaceId=${id}&page=1&limit=100`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch meetings");
      }

      const result = data.data ?? data;

      setMeetings(result.meetings ?? []);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch meetings"
      );
    }
  }, []);

  const fetchWorkspace = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/workspaces");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch workspace");
      }

      const result = data.data ?? data;
      const workspaces: Workspace[] = result.workspaces ?? [];

      if (!workspaces.length) {
        setError("Create a workspace before scheduling meetings.");
        return;
      }

      const id = workspaces[0]._id;

      setWorkspaceId(id);
      await fetchMeetings(id);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch workspace"
      );
    } finally {
      setLoading(false);
    }
  }, [fetchMeetings]);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  const addMeeting = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!workspaceId || creating) return;

    try {
      setCreating(true);
      setError("");

      const startAt = new Date(`${date}T${time}`);

      if (Number.isNaN(startAt.getTime())) {
        throw new Error("Please select a valid date and time");
      }

      const endAt = new Date(startAt.getTime() + 30 * 60 * 1000);

      const response = await fetch("/api/meetings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workspaceId,
          title: title.trim(),
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
          participants: [],
          agenda: [],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create meeting");
      }

      setTitle("");
      setDate("");
      setTime("");
      setShowModal(false);

      await fetchMeetings(workspaceId);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to create meeting"
      );
    } finally {
      setCreating(false);
    }
  };

  const deleteMeeting = async (meetingId: string) => {
    if (deletingId) return;

    try {
      setDeletingId(meetingId);
      setError("");

      const response = await fetch(`/api/meetings/${meetingId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete meeting");
      }

      setMeetings((prev) =>
        prev.filter((meeting) => meeting._id !== meetingId)
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to delete meeting"
      );
    } finally {
      setDeletingId("");
    }
  };

  const visible = meetings.filter((meeting) =>
    meeting.title.toLowerCase().includes(search.toLowerCase())
  );

  const upcomingCount = meetings.filter(
    (meeting) => meeting.status === "scheduled"
  ).length;

  const completedCount = meetings.filter(
    (meeting) => meeting.status === "completed"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-zinc-500">
            Workspace / Meetings
          </p>

          <h1 className="mt-2 text-2xl font-semibold text-white">
            Meetings
          </h1>

          <p className="mt-1 text-sm text-zinc-400">
            Plan meetings and keep important discussions organized.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
        >
          <Plus size={17} />
          Schedule meeting
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <p>{error}</p>

          <button
            onClick={() => setError("")}
            className="shrink-0"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total meetings", meetings.length, CalendarDays],
          ["Upcoming", upcomingCount, Clock3],
          ["Completed", completedCount, Video],
        ].map(([label, count, Icon]) => {
          const StatIcon = Icon as typeof CalendarDays;

          return (
            <div
              key={String(label)}
              className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">
                  {String(label)}
                </p>

                <StatIcon size={18} className="text-violet-400" />
              </div>

              <p className="mt-3 text-3xl font-semibold text-white">
                {String(count)}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-white">
            All meetings
          </h2>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search meetings..."
              className="rounded-lg border border-white/10 bg-[#0b0c12] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="divide-y divide-white/[0.05]">
          {visible.map((meeting) => {
            const status = getMeetingStatus(meeting.status);

            return (
              <div
                key={meeting._id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                    <Video size={20} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-medium text-white">
                      {meeting.title}
                    </h3>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <CalendarDays size={13} />
                        {formatDate(meeting.startAt)}
                      </span>

                      <span className="flex items-center gap-1">
                        <Clock3 size={13} />
                        {formatTime(meeting.startAt)} ·{" "}
                        {getDuration(meeting.startAt, meeting.endAt)}
                      </span>

                      <span className="flex items-center gap-1">
                        <Users size={13} />
                        {meeting.participants?.length ?? 0} members
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs ${
                      status === "Upcoming"
                        ? "bg-violet-500/10 text-violet-300"
                        : status === "Completed"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {status}
                  </span>

                  <button
                    onClick={() => deleteMeeting(meeting._id)}
                    disabled={deletingId === meeting._id}
                    className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                    title="Delete meeting"
                  >
                    {deletingId === meeting._id ? (
                      <span className="block h-4 w-4 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
                    ) : (
                      <X size={16} />
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {visible.length === 0 && (
            <p className="p-10 text-center text-sm text-zinc-500">
              No meetings found.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-violet-500/15 bg-violet-500/[0.05] p-5">
        <div className="flex items-center gap-2 text-violet-300">
          <FileText size={18} />
          <h3 className="font-medium">AI meeting notes</h3>
        </div>

        <p className="mt-2 text-sm text-zinc-400">
          Meeting transcription, summaries and action-item extraction
          will be available after AI integration.
        </p>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={addMeeting}
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151620] p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-semibold text-white">
                Schedule meeting
              </h2>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm text-zinc-300">
              Meeting title
            </label>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Weekly sync"
              className="mb-4 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            />

            <label className="mb-2 block text-sm text-zinc-300">
              Date
            </label>

            <input
              required
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toLocaleDateString("en-CA")}
              className="mb-4 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            />

            <label className="mb-2 block text-sm text-zinc-300">
              Time
            </label>

            <input
              required
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mb-6 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
            />

            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? "Creating..." : "Create meeting"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
