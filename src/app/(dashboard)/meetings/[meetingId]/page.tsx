
"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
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
  MoreHorizontal,
  Play,
  Search,
  MessageSquare,
  ListTodo,
  Mic,
} from "lucide-react";

const meeting = {
  title: "Weekly Product Sync",
  date: "December 30, 2026",
  time: "10:00 AM – 11:00 AM",
  duration: "60 minutes",
  platform: "Google Meet",
  host: "Alex Morgan",
  participants: [
    { name: "Alex Morgan", role: "Host", initials: "AM", color: "bg-violet-500" },
    { name: "Sarah Chen", role: "Designer", initials: "SC", color: "bg-pink-500" },
    { name: "James Wilson", role: "Developer", initials: "JW", color: "bg-blue-500" },
    { name: "Emily Davis", role: "Product Manager", initials: "ED", color: "bg-emerald-500" },
  ],
};

const initialActions = [
  {
    id: 1,
    title: "Finalize the new dashboard design",
    assignee: "Sarah Chen",
    deadline: "Jan 2, 2027",
    completed: true,
  },
  {
    id: 2,
    title: "Implement project activity API",
    assignee: "James Wilson",
    deadline: "Jan 4, 2027",
    completed: false,
  },
  {
    id: 3,
    title: "Review user onboarding flow",
    assignee: "Emily Davis",
    deadline: "Jan 5, 2027",
    completed: false,
  },
  {
    id: 4,
    title: "Share updated project timeline",
    assignee: "Alex Morgan",
    deadline: "Jan 3, 2027",
    completed: false,
  },
];

const transcript = [
  {
    time: "00:02",
    speaker: "Alex Morgan",
    text: "Let's start with the weekly product update. First, I want to review our dashboard progress and discuss what is still pending.",
  },
  {
    time: "05:34",
    speaker: "Sarah Chen",
    text: "The new dashboard designs are almost complete. I've updated the analytics section and improved the overall navigation experience.",
  },
  {
    time: "14:20",
    speaker: "James Wilson",
    text: "The backend integration is progressing. The project activity API is still pending, but the main dashboard endpoints are ready.",
  },
  {
    time: "28:45",
    speaker: "Emily Davis",
    text: "We should also review the onboarding flow. A few steps can be simplified to make the experience better for new users.",
  },
  {
    time: "42:10",
    speaker: "Alex Morgan",
    text: "Great. Let's assign the remaining tasks and make sure everyone has clear deadlines before our next sync.",
  },
];

export default function MeetingDetailPage() {
  const params = useParams();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("summary");
  const [actions, setActions] = useState(initialActions);
  const [search, setSearch] = useState("");

  const meetingId = params.meetingId;

  const toggleAction = (id: number) => {
    setActions((prev) =>
      prev.map((action) =>
        action.id === id
          ? { ...action, completed: !action.completed }
          : action
      )
    );
  };

  const filteredTranscript = transcript.filter(
    (item) =>
      item.speaker.toLowerCase().includes(search.toLowerCase()) ||
      item.text.toLowerCase().includes(search.toLowerCase())
  );

  const completedActions = actions.filter((item) => item.completed).length;

  const copySummary = async () => {
    const summary = `
${meeting.title}

Date: ${meeting.date}
Duration: ${meeting.duration}

Summary:
- Reviewed dashboard development progress.
- Discussed updated dashboard designs and navigation.
- Reviewed pending backend API integration.
- Discussed improvements to the user onboarding flow.

Action Items:
${actions.map((item) => `- ${item.title} (${item.assignee})`).join("\n")}
    `;

    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      alert("Unable to copy summary.");
    }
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
              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                Completed
              </span>
              <span className="text-xs text-zinc-500">
                Meeting ID: {meetingId}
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

          <button className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500">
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
            value: meeting.date,
          },
          {
            icon: Clock3,
            label: "Duration",
            value: meeting.duration,
          },
          {
            icon: Users,
            label: "Participants",
            value: `${meeting.participants.length} people`,
          },
          {
            icon: Video,
            label: "Platform",
            value: meeting.platform,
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

      {/* Participants */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-semibold text-white">Participants</h2>
          <span className="text-xs text-zinc-500">
            {meeting.participants.length} members
          </span>
        </div>

        <div className="flex flex-wrap gap-5">
          {meeting.participants.map((person) => (
            <div key={person.name} className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full ${person.color} text-xs font-semibold text-white`}
              >
                {person.initials}
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  {person.name}
                </p>
                <p className="text-xs text-zinc-500">{person.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AI Summary */}
      <section className="overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.09] to-[#111118]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="font-semibold text-white">AI Meeting Summary</h2>
              <p className="text-xs text-zinc-500">
                Generated summary preview
              </p>
            </div>
          </div>

          <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
            AI Preview
          </span>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <h3 className="mb-2 text-sm font-medium text-white">
              Overview
            </h3>
            <p className="text-sm leading-7 text-zinc-400">
              The team discussed the current product development progress,
              dashboard improvements, backend integration and onboarding
              experience. The team agreed on the remaining priorities and
              assigned responsibilities for the upcoming week.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-medium text-white">
              Key Discussion Points
            </h3>
            <ul className="space-y-2.5">
              {[
                "Dashboard design and navigation improvements are nearly complete.",
                "Project activity API integration is still pending.",
                "The user onboarding flow needs simplification.",
                "Team members agreed on deadlines for remaining tasks.",
              ].map((point, index) => (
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

          <div className="rounded-xl border border-white/[0.06] bg-black/20 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-violet-300">
              <Sparkles size={15} />
              Suggested Next Steps
            </div>
            <p className="text-sm leading-6 text-zinc-400">
              Prioritize the activity API, complete the dashboard design
              review, and validate the updated onboarding flow before the
              next product sync.
            </p>
          </div>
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
                {completedActions}/{actions.length} completed
              </span>
            </div>

            <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-violet-500 transition-all"
                style={{
                  width: `${(completedActions / actions.length) * 100}%`,
                }}
              />
            </div>

            <div className="space-y-3">
              {actions.map((action) => (
                <div
                  key={action.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#171720] p-4"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <button
                      onClick={() => toggleAction(action.id)}
                      className="mt-0.5 shrink-0 text-zinc-500 transition hover:text-violet-400"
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
                        <span>{action.assignee}</span>
                        <span>Due {action.deadline}</span>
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
          </div>
        )}

        {activeTab === "transcript" && (
          <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#111118] p-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-white">Meeting Transcript</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Sample transcript for frontend preview.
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

            <div className="space-y-5">
              {filteredTranscript.map((item, index) => (
                <div
                  key={index}
                  className="flex gap-4 border-b border-white/[0.05] pb-5 last:border-0 last:pb-0"
                >
                  <span className="mt-1 w-12 shrink-0 text-xs tabular-nums text-violet-400">
                    {item.time}
                  </span>

                  <div>
                    <p className="mb-2 text-sm font-medium text-white">
                      {item.speaker}
                    </p>
                    <p className="text-sm leading-7 text-zinc-400">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}

              {filteredTranscript.length === 0 && (
                <p className="py-8 text-center text-sm text-zinc-500">
                  No transcript results found.
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Footer note */}
      <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-[#111118] p-4">
        <Mic size={17} className="mt-0.5 shrink-0 text-zinc-500" />
        <p className="text-xs leading-6 text-zinc-500">
          Meeting transcript, summary and action items are sample frontend
          data. Recording, transcription and AI processing will be connected
          during backend integration.
        </p>
      </div>
    </div>
  );
}
