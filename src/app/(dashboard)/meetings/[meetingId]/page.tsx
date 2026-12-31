
"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Users,
  Video,
  Sparkles,
  FileText,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  ListTodo,
  Mic,
  Search,
} from "lucide-react";

type ActionItem = {
  _id?: string;
  title: string;
  assignedTo?: string | null;
  dueDate?: string | null;
  completed?: boolean;
};

type Meeting = {
  _id: string;
  title: string;
  description?: string;
  startAt: string;
  endAt: string;
  meetingLink?: string;
  participants: string[];
  agenda: string[];
  summary?: string;
  transcript?: string;
  status: "scheduled" | "completed" | "cancelled";
  actionItems: ActionItem[];
};

export default function MeetingDetailPage() {
  const params = useParams();
  const router = useRouter();

  const meetingId = params.meetingId as string;

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [activeTab, setActiveTab] = useState("summary");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingAction, setUpdatingAction] = useState<number | null>(null);
  const [error, setError] = useState("");

  const fetchMeeting = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/meetings/${meetingId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch meeting");
      }

      setMeeting(data.data ?? data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [meetingId]);

  useEffect(() => {
    if (meetingId) fetchMeeting();
  }, [meetingId, fetchMeeting]);

  const duration = useMemo(() => {
    if (!meeting) return "—";

    const minutes = Math.max(
      0,
      Math.round(
        (new Date(meeting.endAt).getTime() -
          new Date(meeting.startAt).getTime()) /
          60000
      )
    );

    if (minutes < 60) return `${minutes} minutes`;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return remainingMinutes
      ? `${hours}h ${remainingMinutes}m`
      : `${hours} hours`;
  }, [meeting]);

  const completedActions =
    meeting?.actionItems?.filter((item) => item.completed).length ?? 0;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const formatTime = (date: string) =>
    new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatDeadline = (date?: string | null) => {
    if (!date) return "No deadline";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const toggleAction = async (index: number) => {
    if (!meeting) return;

    const updatedActions = meeting.actionItems.map((item, i) =>
      i === index
        ? { ...item, completed: !item.completed }
        : item
    );

    try {
      setUpdatingAction(index);

      const response = await fetch(`/api/meetings/${meetingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          actionItems: updatedActions.map((item) => ({
            title: item.title,
            assignedTo: item.assignedTo ?? null,
            dueDate: item.dueDate ?? null,
            completed: Boolean(item.completed),
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update action item");
      }

      setMeeting(data.data ?? data);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to update action item"
      );
    } finally {
      setUpdatingAction(null);
    }
  };

  const copySummary = async () => {
    if (!meeting) return;

    const summary = `
${meeting.title}

Date: ${formatDate(meeting.startAt)}
Time: ${formatTime(meeting.startAt)} - ${formatTime(meeting.endAt)}
Duration: ${duration}

Description:
${meeting.description || "No description"}

Agenda:
${meeting.agenda?.map((item) => `- ${item}`).join("\n") || "No agenda"}

Summary:
${meeting.summary || "No meeting summary available"}

Action Items:
${
  meeting.actionItems
    ?.map(
      (item) =>
        `- ${item.title} | ${
          item.completed ? "Completed" : "Pending"
        }`
    )
    .join("\n") || "No action items"
}
    `.trim();

    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      alert("Unable to copy summary.");
    }
  };

  const exportMeeting = () => {
    if (!meeting) return;

    const content = `
${meeting.title}

Date: ${formatDate(meeting.startAt)}
Time: ${formatTime(meeting.startAt)} - ${formatTime(meeting.endAt)}
Duration: ${duration}
Status: ${meeting.status}

Description:
${meeting.description || "No description"}

Agenda:
${meeting.agenda?.map((item) => `- ${item}`).join("\n") || "No agenda"}

Summary:
${meeting.summary || "No meeting summary available"}

Action Items:
${
  meeting.actionItems
    ?.map(
      (item) =>
        `- ${item.title} (${item.completed ? "Completed" : "Pending"})`
    )
    .join("\n") || "No action items"
}

Transcript:
${meeting.transcript || "No transcript available"}
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement("a");

    link.href = url;
    link.download = `${meeting.title.replace(/[^a-z0-9]/gi, "-")}.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const filteredTranscript = meeting?.transcript
    ?.split("\n")
    .filter((line) =>
      line.toLowerCase().includes(search.toLowerCase())
    ) ?? [];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
          <p className="text-sm text-zinc-500">Loading meeting...</p>
        </div>
      </div>
    );
  }

  if (error || !meeting) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-sm text-red-400">
          {error || "Meeting not found"}
        </p>
        <button
          onClick={() => router.push("/meetings")}
          className="rounded-xl bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-500"
        >
          Back to meetings
        </button>
      </div>
    );
  }

  const statusStyles = {
    scheduled: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    completed: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    cancelled: "border-red-500/20 bg-red-500/10 text-red-400",
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-3">
          <button
            onClick={() => router.push("/meetings")}
            className="flex items-center gap-2 text-sm text-zinc-500 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to meetings
          </button>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[meeting.status]}`}
              >
                {meeting.status}
              </span>
              <span className="text-xs text-zinc-500">
                Meeting ID: {meeting._id}
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {meeting.title}
            </h1>

            <p className="mt-2 text-sm text-zinc-500">
              Review meeting notes, discussion and assigned action items.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copySummary}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#15151d] px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5"
          >
            <Copy size={15} />
            <span className="hidden sm:inline">Copy summary</span>
          </button>

          <button
            onClick={exportMeeting}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Meeting information */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            icon: CalendarDays,
            label: "Date",
            value: formatDate(meeting.startAt),
          },
          {
            icon: Clock3,
            label: "Duration",
            value: duration,
          },
          {
            icon: Users,
            label: "Participants",
            value: `${meeting.participants?.length ?? 0} people`,
          },
          {
            icon: Video,
            label: "Platform",
            value: meeting.meetingLink ? "Online meeting" : "Not specified",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/[0.07] bg-[#111118] p-4"
          >
            <div className="mb-3 flex items-center gap-2 text-zinc-500">
              <item.icon size={16} />
              <span className="text-xs">{item.label}</span>
            </div>
            <p className="text-sm font-medium text-white">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Meeting link */}
      {meeting.meetingLink && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#111118] p-4">
          <div>
            <p className="text-sm font-medium text-white">Meeting link</p>
            <p className="mt-1 break-all text-xs text-zinc-500">
              {meeting.meetingLink}
            </p>
          </div>
          <a
            href={meeting.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
          >
            Join meeting
          </a>
        </div>
      )}

      {/* Participants */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-semibold text-white">Participants</h2>
          <span className="text-xs text-zinc-500">
            {meeting.participants?.length ?? 0} members
          </span>
        </div>

        {meeting.participants?.length ? (
          <div className="flex flex-wrap gap-3">
            {meeting.participants.map((person, index) => (
              <div
                key={person}
                className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#171720] px-3 py-2"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-300">
                  {index + 1}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">
                    Team member
                  </p>
                  <p className="text-xs text-zinc-500">
                    {person}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-500">
            No participants added to this meeting.
          </p>
        )}
      </section>

      {/* Meeting Summary */}
      <section className="overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.09] to-[#111118]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="font-semibold text-white">Meeting Summary</h2>
              <p className="text-xs text-zinc-500">
                Saved meeting summary
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <h3 className="mb-2 text-sm font-medium text-white">
              Overview
            </h3>
            <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-400">
              {meeting.summary || "No meeting summary available yet."}
            </p>
          </div>

          {meeting.agenda?.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-medium text-white">
                Meeting Agenda
              </h3>
              <ul className="space-y-2.5">
                {meeting.agenda.map((point, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm text-zinc-400"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!meeting.summary && (
            <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
              <p className="text-sm text-zinc-500">
                A summary has not been added to this meeting yet.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Tabs */}
      <section>
        <div className="flex flex-wrap items-center gap-1 border-b border-white/[0.07]">
          <button
            onClick={() => setActiveTab("summary")}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm transition ${
              activeTab === "summary"
                ? "border-violet-500 text-violet-400"
                : "border-transparent text-zinc-500 hover:text-white"
            }`}
          >
            <ListTodo size={16} />
            Action Items
          </button>

          <button
            onClick={() => setActiveTab("transcript")}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm transition ${
              activeTab === "transcript"
                ? "border-violet-500 text-violet-400"
                : "border-transparent text-zinc-500 hover:text-white"
            }`}
          >
            <FileText size={16} />
            Transcript
          </button>
        </div>

        {activeTab === "summary" && (
          <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-white">Action Items</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Tasks identified during this meeting.
                </p>
              </div>

              <span className="rounded-lg bg-violet-500/10 px-3 py-1.5 text-xs text-violet-300">
                {completedActions}/{meeting.actionItems?.length ?? 0} completed
              </span>
            </div>

            {meeting.actionItems?.length ? (
              <>
                <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all"
                    style={{
                      width: `${
                        (completedActions / meeting.actionItems.length) * 100
                      }%`,
                    }}
                  />
                </div>

                <div className="space-y-3">
                  {meeting.actionItems.map((action, index) => (
                    <div
                      key={action._id || index}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#171720] p-4"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <button
                          disabled={updatingAction === index}
                          onClick={() => toggleAction(index)}
                          className="mt-0.5 shrink-0 text-zinc-500 transition hover:text-violet-400 disabled:opacity-50"
                        >
                          {action.completed ? (
                            <CheckCircle2
                              size={19}
                              className="text-emerald-400"
                            />
                          ) : (
                            <Circle size={19} />
                          )}
                        </button>

                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium ${
                              action.completed
                                ? "text-zinc-500 line-through"
                                : "text-zinc-200"
                            }`}
                          >
                            {action.title}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-3 text-xs text-zinc-500">
                            {action.assignedTo && (
                              <span>{action.assignedTo}</span>
                            )}
                            <span>
                              Due {formatDeadline(action.dueDate)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs ${
                          action.completed
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {action.completed ? "Completed" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="py-8 text-center text-sm text-zinc-500">
                No action items available for this meeting.
              </p>
            )}
          </div>
        )}

        {activeTab === "transcript" && (
          <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-white">
                  Meeting Transcript
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Saved meeting transcript.
                </p>
              </div>

              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search transcript..."
                  className="w-full rounded-xl border border-white/10 bg-[#171720] py-2 pl-9 pr-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500/50 sm:w-64"
                />
              </div>
            </div>

            {meeting.transcript ? (
              <div className="space-y-4">
                {filteredTranscript.map((line, index) => (
                  <div
                    key={index}
                    className="flex gap-4 border-b border-white/[0.05] pb-4 last:border-0 last:pb-0"
                  >
                    <span className="mt-1 text-xs text-violet-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-400">
                      {line}
                    </p>
                  </div>
                ))}

                {filteredTranscript.length === 0 && (
                  <p className="py-8 text-center text-sm text-zinc-500">
                    No transcript results found.
                  </p>
                )}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-zinc-500">
                No transcript available for this meeting.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Footer note */}
      <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-[#111118] p-4">
        <Mic size={17} className="mt-0.5 shrink-0 text-zinc-500" />
        <p className="text-xs leading-6 text-zinc-500">
          Meeting summary, transcript and action items are displayed from
          saved meeting data. Recording and automatic transcription are
          separate integrations.
        </p>
      </div>
    </div>
  );
}
