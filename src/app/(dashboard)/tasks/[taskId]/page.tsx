
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft, CalendarDays, User, Flag, MessageSquare,
  Paperclip, Plus, Send, CheckCircle2, Trash2
} from "lucide-react";

type Comment = {
  id: number;
  name: string;
  initials: string;
  message: string;
  time: string;
};

export default function TaskDetailPage() {
  const params = useParams<{ taskId: string }>();

  const [title, setTitle] = useState("Build responsive navigation");
  const [description, setDescription] = useState(
    "Create a responsive navigation system that works across desktop, tablet and mobile screens. Ensure accessibility and consistent styling."
  );
  const [status, setStatus] = useState("In Progress");
  const [priority, setPriority] = useState("High");
  const [dueDate, setDueDate] = useState("2027-01-04");
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<Comment[]>([
    { id: 1, name: "Sarah Chen", initials: "SC", message: "Please make sure the mobile menu is accessible using the keyboard.", time: "2 hours ago" },
    { id: 2, name: "Alex Morgan", initials: "AM", message: "I have shared the updated navigation references.", time: "1 hour ago" },
  ]);

  function addComment(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;

    setComments(prev => [...prev, {
      id: Date.now(),
      name: "You",
      initials: "YO",
      message: comment.trim(),
      time: "Just now",
    }]);
    setComment("");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <Link href="/tasks" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
        <ArrowLeft size={16} /> Back to tasks
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-zinc-500">Tasks / Task #{params.taskId}</p>
          <input value={title} onChange={e => setTitle(e.target.value)} className="mt-3 w-full bg-transparent text-2xl font-semibold text-white outline-none focus:border-b focus:border-violet-500" />
          <p className="mt-3 text-sm text-zinc-500">Project: <Link href="/projects/1" className="text-violet-400 hover:text-violet-300">Website Redesign</Link></p>
        </div>
        <span className="rounded-full bg-violet-500/10 px-3 py-1.5 text-xs text-violet-300">Task detail</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <h2 className="font-semibold text-white">Description</h2>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={6} className="mt-4 w-full resize-y rounded-xl border border-white/[0.07] bg-[#0b0c12] p-4 text-sm leading-6 text-zinc-300 outline-none focus:border-violet-500" />
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2"><MessageSquare size={18} className="text-violet-400" /><h2 className="font-semibold text-white">Comments</h2><span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-zinc-400">{comments.length}</span></div>
            </div>

            <form onSubmit={addComment} className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-300">YO</div>
              <div className="min-w-0 flex-1">
                <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Write a comment..." rows={2} className="w-full resize-none rounded-xl border border-white/10 bg-[#0b0c12] p-3 text-sm text-white outline-none focus:border-violet-500" />
                <div className="mt-2 flex justify-end"><button disabled={!comment.trim()} className="flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-500 disabled:opacity-40"><Send size={14} /> Send comment</button></div>
              </div>
            </form>

            <div className="mt-6 space-y-5">
              {comments.map(item => (
                <div key={item.id} className="flex gap-3 border-t border-white/[0.05] pt-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-700 text-xs font-semibold text-white">{item.initials}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-medium text-white">{item.name}</p><span className="text-xs text-zinc-600">{item.time}</span></div>
                    <p className="mt-2 text-sm leading-6 text-zinc-400">{item.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <h2 className="mb-5 font-semibold text-white">Task properties</h2>

            <label className="mb-2 flex items-center gap-2 text-xs text-zinc-500"><CheckCircle2 size={15} /> Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)} className="mb-5 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500">
              <option>To Do</option><option>In Progress</option><option>In Review</option><option>Completed</option>
            </select>

            <label className="mb-2 flex items-center gap-2 text-xs text-zinc-500"><Flag size={15} /> Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value)} className="mb-5 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500">
              <option>Low</option><option>Medium</option><option>High</option>
            </select>

            <label className="mb-2 flex items-center gap-2 text-xs text-zinc-500"><CalendarDays size={15} /> Due date</label>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="mb-5 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none" />

            <label className="mb-2 flex items-center gap-2 text-xs text-zinc-500"><User size={15} /> Assigned to</label>
            <select className="w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none">
              <option>James Wilson</option><option>Sarah Chen</option><option>Alex Morgan</option><option>Emily Davis</option>
            </select>
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <h2 className="font-semibold text-white">Attachments</h2>
            <div className="mt-4 rounded-xl border border-dashed border-white/10 p-5 text-center">
              <Paperclip className="mx-auto text-zinc-500" size={20} />
              <p className="mt-2 text-xs text-zinc-500">File attachments will be available after storage integration.</p>
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <h2 className="font-semibold text-white">Subtasks</h2>
            <div className="mt-4 space-y-3 text-sm text-zinc-400">
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-violet-500" /> Desktop navigation</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-violet-500" /> Mobile navigation</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-violet-500" /> Accessibility review</label>
            </div>
            <button className="mt-4 flex items-center gap-2 text-xs text-violet-400 hover:text-violet-300"><Plus size={14} /> Add subtask</button>
          </section>
        </aside>
      </div>
    </div>
  );
}
