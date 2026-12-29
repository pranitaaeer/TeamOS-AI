
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Settings2, Users, FolderKanban, CheckCircle2,
  Clock3, Plus, MoreHorizontal, Activity, ArrowUpRight
} from "lucide-react";

const workspaceData = {
  name: "Design & Development",
  description: "A shared space for product design and engineering.",
  members: 12,
  projects: 5,
  completed: 28,
  pending: 9,
};

const projects = [
  { id: "1", name: "Website Redesign", description: "Redesign the company website.", progress: 75, status: "In Progress", color: "bg-violet-500" },
  { id: "2", name: "Mobile App Development", description: "Build the next-generation mobile experience.", progress: 45, status: "In Progress", color: "bg-blue-500" },
  { id: "3", name: "Design System", description: "Create reusable UI components.", progress: 100, status: "Completed", color: "bg-emerald-500" },
];

const members = [
  { name: "Alex Morgan", initials: "AM", role: "Owner", color: "bg-violet-500/20 text-violet-300" },
  { name: "Sarah Chen", initials: "SC", role: "Admin", color: "bg-blue-500/20 text-blue-300" },
  { name: "James Wilson", initials: "JW", role: "Member", color: "bg-emerald-500/20 text-emerald-300" },
  { name: "Emily Davis", initials: "ED", role: "Member", color: "bg-pink-500/20 text-pink-300" },
];

export default function WorkspaceDetailPage() {
  const params = useParams<{ workspaceId: string }>();

  return (
    <div className="space-y-7">
      <Link href="/workspaces" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
        <ArrowLeft size={16} /> Back to workspaces
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs text-zinc-500">
            <span>Workspaces</span><span>/</span><span>{params.workspaceId}</span>
          </div>
          <h1 className="text-2xl font-semibold text-white">{workspaceData.name}</h1>
          <p className="mt-2 text-sm text-zinc-400">{workspaceData.description}</p>
        </div>
        <button className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/5">
          <Settings2 size={16} /> Workspace settings
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Team members", value: workspaceData.members, icon: Users },
          { label: "Total projects", value: workspaceData.projects, icon: FolderKanban },
          { label: "Completed tasks", value: workspaceData.completed, icon: CheckCircle2 },
          { label: "Pending tasks", value: workspaceData.pending, icon: Clock3 },
        ].map(item => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">{item.label}</p>
                <Icon size={19} className="text-violet-400" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-white">{item.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
          <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
            <div>
              <h2 className="font-semibold text-white">Workspace projects</h2>
              <p className="mt-1 text-xs text-zinc-500">Projects inside this workspace</p>
            </div>
            <Link href="/projects" className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300">All projects <ArrowUpRight size={14} /></Link>
          </div>

          <div className="divide-y divide-white/[0.05]">
            {projects.map(project => (
              <Link key={project.id} href={`/projects/${project.id}`} className="block p-5 transition hover:bg-white/[0.025]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-medium text-white">{project.name}</h3>
                    <p className="mt-1 text-xs text-zinc-500">{project.description}</p>
                  </div>
                  <MoreHorizontal size={18} className="text-zinc-500" />
                </div>
                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Progress</span>
                  <span className="text-zinc-300">{project.progress}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                  <div className={`h-full rounded-full ${project.color}`} style={{ width: `${project.progress}%` }} />
                </div>
                <p className="mt-2 text-xs text-zinc-500">{project.status}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
          <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
            <div>
              <h2 className="font-semibold text-white">Team members</h2>
              <p className="mt-1 text-xs text-zinc-500">People in this workspace</p>
            </div>
            <Link href="/team" className="text-xs text-violet-400 hover:text-violet-300">View all</Link>
          </div>
          <div className="space-y-4 p-5">
            {members.map(member => (
              <div key={member.name} className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold ${member.color}`}>{member.initials}</div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white">{member.name}</p>
                  <p className="mt-1 text-xs text-zinc-500">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-white/[0.06] p-5">
            <Link href="/team" className="flex items-center justify-center gap-2 rounded-lg border border-white/10 py-2.5 text-sm text-zinc-300 hover:bg-white/5">
              <Plus size={16} /> Manage members
            </Link>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
        <div className="flex items-center gap-2"><Activity size={18} className="text-violet-400" /><h2 className="font-semibold text-white">Workspace activity</h2></div>
        <div className="mt-5 space-y-4">
          {[
            ["Sarah Chen", "completed Design system review", "10 minutes ago"],
            ["Alex Morgan", "created Mobile App Development", "1 hour ago"],
            ["James Wilson", "updated API integration task", "3 hours ago"],
          ].map(([person, action, time]) => (
            <div key={person + action} className="flex flex-wrap justify-between gap-2 border-b border-white/[0.05] pb-4 last:border-0 last:pb-0">
              <p className="text-sm text-zinc-300"><span className="font-medium text-white">{person}</span> {action}</p>
              <span className="text-xs text-zinc-500">{time}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
