
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft, Plus, CalendarDays, Users, CheckCircle2,
  Clock3, MoreHorizontal, Search, X, Circle, AlertCircle
} from "lucide-react";

type ProjectTask = {
  id: number;
  title: string;
  status: "To Do" | "In Progress" | "Completed";
  priority: "High" | "Medium" | "Low";
  assignee: string;
  dueDate: string;
};

const initialTasks: ProjectTask[] = [
  { id: 1, title: "Create project wireframes", status: "Completed", priority: "High", assignee: "Sarah Chen", dueDate: "Jan 02, 2027" },
  { id: 2, title: "Build responsive navigation", status: "In Progress", priority: "High", assignee: "James Wilson", dueDate: "Jan 04, 2027" },
  { id: 3, title: "Implement dashboard UI", status: "In Progress", priority: "Medium", assignee: "Alex Morgan", dueDate: "Jan 06, 2027" },
  { id: 4, title: "Review component library", status: "To Do", priority: "Low", assignee: "Emily Davis", dueDate: "Jan 08, 2027" },
  { id: 5, title: "Perform final QA", status: "To Do", priority: "High", assignee: "James Wilson", dueDate: "Jan 10, 2027" },
];

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const [tasks, setTasks] = useState(initialTasks);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState<ProjectTask["priority"]>("Medium");

  const completed = tasks.filter(t => t.status === "Completed").length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const filtered = useMemo(() => tasks.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase())
  ), [tasks, search]);

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks(prev => [...prev, {
      id: Date.now(),
      title: newTask.trim(),
      status: "To Do",
      priority,
      assignee: "You",
      dueDate: "Not set",
    }]);
    setNewTask("");
    setPriority("Medium");
    setShowModal(false);
  }

  return (
    <div className="space-y-7">
      <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
        <ArrowLeft size={16} /> Back to projects
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs text-zinc-500">Projects / {params.projectId}</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Website Redesign</h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">Redesign the company website with a modern interface, improved accessibility and responsive user experience.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-300">In Progress</span>
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">Medium priority</span>
          </div>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500">
          <Plus size={17} /> Add task
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total tasks", tasks.length, Circle],
          ["Completed", completed, CheckCircle2],
          ["In progress", tasks.filter(t => t.status === "In Progress").length, Clock3],
          ["Team members", 4, Users],
        ].map(([label, value, Icon]) => (
          <div key={String(label)} className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <p className="text-sm text-zinc-400">{String(label)}</p>
            <p className="mt-3 text-3xl font-semibold text-white">{String(value)}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
        <div className="flex items-center justify-between">
          <div><h2 className="font-semibold text-white">Project progress</h2><p className="mt-1 text-xs text-zinc-500">Based on completed tasks</p></div>
          <span className="text-xl font-semibold text-violet-300">{progress}%</span>
        </div>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/[0.07]">
          <div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-3 flex justify-between text-xs text-zinc-500"><span>{completed} completed</span><span>{tasks.length - completed} remaining</span></div>
      </section>

      <section className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="font-semibold text-white">Project tasks</h2><p className="mt-1 text-xs text-zinc-500">Manage tasks associated with this project.</p></div>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." className="rounded-lg border border-white/10 bg-[#0b0c12] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-violet-500" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-zinc-500">
              <tr><th className="px-5 py-4 font-medium">Task</th><th className="px-5 py-4 font-medium">Status</th><th className="px-5 py-4 font-medium">Priority</th><th className="px-5 py-4 font-medium">Assignee</th><th className="px-5 py-4 font-medium">Due date</th></tr>
            </thead>
            <tbody>
              {filtered.map(task => (
                <tr key={task.id} className="border-t border-white/[0.05]">
                  <td className="px-5 py-4"><Link href={`/tasks/${task.id}`} className="font-medium text-white hover:text-violet-300">{task.title}</Link></td>
                  <td className="px-5 py-4">
                    <select value={task.status} onChange={e => setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: e.target.value as ProjectTask["status"] } : t))} className="rounded-lg border border-white/10 bg-[#171822] px-2 py-1.5 text-xs text-zinc-300 outline-none">
                      <option>To Do</option><option>In Progress</option><option>Completed</option>
                    </select>
                  </td>
                  <td className="px-5 py-4"><span className={task.priority === "High" ? "text-red-400" : task.priority === "Medium" ? "text-amber-400" : "text-zinc-400"}>{task.priority}</span></td>
                  <td className="px-5 py-4 text-zinc-400">{task.assignee}</td>
                  <td className="px-5 py-4 text-zinc-400">{task.dueDate}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} className="p-10 text-center text-zinc-500">No tasks found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
        <h2 className="font-semibold text-white">Project information</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="flex items-center gap-3"><CalendarDays className="text-violet-400" size={19} /><div><p className="text-xs text-zinc-500">Created on</p><p className="mt-1 text-sm text-white">December 20, 2026</p></div></div>
          <div className="flex items-center gap-3"><Users className="text-violet-400" size={19} /><div><p className="text-xs text-zinc-500">Project owner</p><p className="mt-1 text-sm text-white">Alex Morgan</p></div></div>
        </div>
      </section>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={addTask} className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151620] p-6">
            <div className="mb-5 flex items-center justify-between"><h2 className="font-semibold text-white">Add project task</h2><button type="button" onClick={() => setShowModal(false)} className="text-zinc-400"><X size={20} /></button></div>
            <label className="mb-2 block text-sm text-zinc-300">Task title</label>
            <input required value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Enter task title" className="mb-4 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500" />
            <label className="mb-2 block text-sm text-zinc-300">Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value as ProjectTask["priority"])} className="mb-6 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none"><option>Low</option><option>Medium</option><option>High</option></select>
            <button className="w-full rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-500">Create task</button>
          </form>
        </div>
      )}
    </div>
  );
}
