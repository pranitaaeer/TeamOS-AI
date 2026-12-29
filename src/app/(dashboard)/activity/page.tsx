
"use client";

import { useState } from "react";
import {
  Activity, CheckCircle2, MessageSquare, FolderKanban,
  UserPlus, FileText, Filter
} from "lucide-react";

const activities = [
  { id: 1, name: "Sarah Chen", action: "completed a task", target: "Design system review", time: "10 minutes ago", type: "task" },
  { id: 2, name: "Alex Morgan", action: "created a project", target: "Mobile App Redesign", time: "45 minutes ago", type: "project" },
  { id: 3, name: "James Wilson", action: "commented on", target: "API integration", time: "2 hours ago", type: "comment" },
  { id: 4, name: "Emily Davis", action: "joined the workspace", target: "", time: "Yesterday", type: "member" },
  { id: 5, name: "Sarah Chen", action: "uploaded a document", target: "Product Requirements.pdf", time: "Yesterday", type: "document" },
  { id: 6, name: "Alex Morgan", action: "completed a task", target: "Sprint planning", time: "2 days ago", type: "task" },
];

const iconMap = {
  task: CheckCircle2,
  project: FolderKanban,
  comment: MessageSquare,
  member: UserPlus,
  document: FileText,
};

export default function ActivityPage() {
  const [filter, setFilter] = useState("All activity");

  const visible = activities.filter(item =>
    filter === "All activity" ||
    (filter === "Tasks" && item.type === "task") ||
    (filter === "Projects" && item.type === "project") ||
    (filter === "Team" && item.type === "member")
  );

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm text-zinc-500">Workspace / Activity</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">Activity</h1>
        <p className="mt-1 text-sm text-zinc-400">See what's happening across your workspace.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5"><Activity className="text-violet-400" size={20} /><p className="mt-4 text-3xl font-semibold text-white">{activities.length}</p><p className="mt-1 text-sm text-zinc-500">Recent activities</p></div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5"><CheckCircle2 className="text-emerald-400" size={20} /><p className="mt-4 text-3xl font-semibold text-white">{activities.filter(a => a.type === "task").length}</p><p className="mt-1 text-sm text-zinc-500">Task updates</p></div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5"><UserPlus className="text-blue-400" size={20} /><p className="mt-4 text-3xl font-semibold text-white">{activities.filter(a => a.type === "member").length}</p><p className="mt-1 text-sm text-zinc-500">Team updates</p></div>
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-white">Recent activity</h2>
          <div className="flex items-center gap-2"><Filter size={15} className="text-zinc-500" /><select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2 text-sm text-zinc-300 outline-none"><option>All activity</option><option>Tasks</option><option>Projects</option><option>Team</option></select></div>
        </div>
        <div className="divide-y divide-white/[0.05]">
          {visible.map(item => {
            const Icon = iconMap[item.type as keyof typeof iconMap];
            return <div key={item.id} className="flex gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400"><Icon size={18} /></div>
              <div className="min-w-0"><p className="text-sm text-zinc-300"><span className="font-medium text-white">{item.name}</span> {item.action} {item.target && <span className="font-medium text-violet-300">{item.target}</span>}</p><p className="mt-1 text-xs text-zinc-500">{item.time}</p></div>
            </div>;
          })}
          {visible.length === 0 && <p className="p-10 text-center text-sm text-zinc-500">No activities in this category.</p>}
        </div>
      </div>
      <p className="text-xs text-zinc-600">Sample activity feed. Live workspace events will be connected later.</p>
    </div>
  );
}
