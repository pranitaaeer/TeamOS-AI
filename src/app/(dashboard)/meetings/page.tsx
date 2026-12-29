
"use client";

import { useState } from "react";
import {
  CalendarDays, Plus, Clock3, Video, Search, X,
  Users, FileText
} from "lucide-react";

type Meeting = {
  id: number;
  title: string;
  date: string;
  time: string;
  duration: string;
  attendees: string;
  status: "Upcoming" | "Completed";
};

const initialMeetings: Meeting[] = [
  { id: 1, title: "Weekly Team Sync", date: "Jan 04, 2027", time: "10:00 AM", duration: "30 min", attendees: "6 members", status: "Upcoming" },
  { id: 2, title: "Product Planning", date: "Jan 05, 2027", time: "02:30 PM", duration: "60 min", attendees: "4 members", status: "Upcoming" },
  { id: 3, title: "Sprint Review", date: "Dec 28, 2026", time: "11:00 AM", duration: "45 min", attendees: "5 members", status: "Completed" },
];

export default function MeetingsPage() {
  const [meetings, setMeetings] = useState(initialMeetings);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  function addMeeting(e: React.FormEvent) {
    e.preventDefault();
    setMeetings(prev => [{
      id: Date.now(), title, date, time,
      duration: "30 min", attendees: "You",
      status: "Upcoming"
    }, ...prev]);
    setTitle("");
    setDate("");
    setTime("");
    setShowModal(false);
  }

  const visible = meetings.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-zinc-500">Workspace / Meetings</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Meetings</h1>
          <p className="mt-1 text-sm text-zinc-400">Plan meetings and keep important discussions organized.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"><Plus size={17} /> Schedule meeting</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total meetings", meetings.length, CalendarDays],
          ["Upcoming", meetings.filter(m => m.status === "Upcoming").length, Clock3],
          ["Completed", meetings.filter(m => m.status === "Completed").length, Video],
        ].map(([label, count]) => (
          <div key={String(label)} className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <p className="text-sm text-zinc-400">{String(label)}</p>
            <p className="mt-3 text-3xl font-semibold text-white">{String(count)}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-white">All meetings</h2>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search meetings..." className="rounded-lg border border-white/10 bg-[#0b0c12] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-violet-500" />
          </div>
        </div>
        <div className="divide-y divide-white/[0.05]">
          {visible.map(meeting => (
            <div key={meeting.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400"><Video size={20} /></div>
                <div>
                  <h3 className="font-medium text-white">{meeting.title}</h3>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-500">
                    <span className="flex items-center gap-1"><CalendarDays size={13} />{meeting.date}</span>
                    <span className="flex items-center gap-1"><Clock3 size={13} />{meeting.time} · {meeting.duration}</span>
                    <span className="flex items-center gap-1"><Users size={13} />{meeting.attendees}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs ${meeting.status === "Upcoming" ? "bg-violet-500/10 text-violet-300" : "bg-zinc-500/10 text-zinc-400"}`}>{meeting.status}</span>
                <button onClick={() => setMeetings(prev => prev.filter(m => m.id !== meeting.id))} className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400" title="Delete meeting"><X size={16} /></button>
              </div>
            </div>
          ))}
          {visible.length === 0 && <p className="p-10 text-center text-sm text-zinc-500">No meetings found.</p>}
        </div>
      </div>

      <div className="rounded-2xl border border-violet-500/15 bg-violet-500/[0.05] p-5">
        <div className="flex items-center gap-2 text-violet-300"><FileText size={18} /><h3 className="font-medium">AI meeting notes</h3></div>
        <p className="mt-2 text-sm text-zinc-400">Meeting transcription, summaries and action-item extraction will be available after AI integration.</p>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={addMeeting} className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151620] p-6">
            <div className="mb-5 flex items-center justify-between"><h2 className="font-semibold text-white">Schedule meeting</h2><button type="button" onClick={() => setShowModal(false)} className="text-zinc-400"><X size={20} /></button></div>
            <label className="mb-2 block text-sm text-zinc-300">Meeting title</label>
            <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="Weekly sync" className="mb-4 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500" />
            <label className="mb-2 block text-sm text-zinc-300">Date</label>
            <input required type="date" value={date} onChange={e => setDate(e.target.value)} className="mb-4 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none" />
            <label className="mb-2 block text-sm text-zinc-300">Time</label>
            <input required type="time" value={time} onChange={e => setTime(e.target.value)} className="mb-6 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none" />
            <button className="w-full rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-500">Create meeting</button>
          </form>
        </div>
      )}
    </div>
  );
}
