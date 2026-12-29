
"use client";

import { useMemo, useState } from "react";
import {
  Search, Plus, MoreHorizontal, Mail, ShieldCheck,
  Users, X, UserPlus
} from "lucide-react";

type Member = {
  id: number;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
  status: "Active" | "Pending";
  color: string;
  initials: string;
};

const initialMembers: Member[] = [
  { id: 1, name: "Alex Morgan", email: "alex@team.com", role: "Owner", status: "Active", color: "bg-violet-500/20 text-violet-300", initials: "AM" },
  { id: 2, name: "Sarah Chen", email: "sarah@team.com", role: "Admin", status: "Active", color: "bg-blue-500/20 text-blue-300", initials: "SC" },
  { id: 3, name: "James Wilson", email: "james@team.com", role: "Member", status: "Active", color: "bg-emerald-500/20 text-emerald-300", initials: "JW" },
  { id: 4, name: "Emily Davis", email: "emily@team.com", role: "Member", status: "Pending", color: "bg-pink-500/20 text-pink-300", initials: "ED" },
  { id: 5, name: "Daniel Kim", email: "daniel@team.com", role: "Member", status: "Active", color: "bg-orange-500/20 text-orange-300", initials: "DK" },
];

export default function TeamPage() {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Member["role"]>("Member");

  const filtered = useMemo(
    () => members.filter(m =>
      `${m.name} ${m.email}`.toLowerCase().includes(search.toLowerCase())
    ),
    [members, search]
  );

  function inviteMember(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    const name = email.split("@")[0]
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, c => c.toUpperCase());

    setMembers(prev => [...prev, {
      id: Date.now(),
      name,
      email,
      role,
      status: "Pending",
      color: "bg-cyan-500/20 text-cyan-300",
      initials: name.split(" ").map(x => x[0]).join("").slice(0, 2),
    }]);

    setEmail("");
    setRole("Member");
    setShowInvite(false);
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-zinc-500">Workspace / Team</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Team members</h1>
          <p className="mt-1 text-sm text-zinc-400">Manage your workspace members and permissions.</p>
        </div>
        <button onClick={() => setShowInvite(true)} className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500">
          <UserPlus size={17} /> Invite member
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total members", members.length, Users],
          ["Active members", members.filter(m => m.status === "Active").length, ShieldCheck],
          ["Pending invites", members.filter(m => m.status === "Pending").length, Mail],
        ].map(([label, value, Icon]) => (
          <div key={String(label)} className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">{String(label)}</p>
              <Users size={18} className="text-violet-400" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-white">{String(value)}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/[0.07] bg-[#11121a]">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-white">All members</h2>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members..." className="w-full rounded-lg border border-white/10 bg-[#0b0c12] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-violet-500 sm:w-64" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-5 py-4 font-medium">Member</th>
                <th className="px-5 py-4 font-medium">Role</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(member => (
                <tr key={member.id} className="border-t border-white/[0.05]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold ${member.color}`}>{member.initials}</div>
                      <div>
                        <p className="font-medium text-white">{member.name}</p>
                        <p className="mt-0.5 text-xs text-zinc-500">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-zinc-300">{member.role}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs ${member.status === "Active" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>{member.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <button disabled={member.role === "Owner"} onClick={() => setMembers(prev => prev.filter(m => m.id !== member.id))} className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30" title="Remove member">
                      <MoreHorizontal size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={4} className="py-10 text-center text-zinc-500">No members found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={inviteMember} className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151620] p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Invite team member</h2>
              <button type="button" onClick={() => setShowInvite(false)} className="text-zinc-400"><X size={20} /></button>
            </div>
            <label className="mb-2 block text-sm text-zinc-300">Email address</label>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" className="mb-4 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500" />
            <label className="mb-2 block text-sm text-zinc-300">Workspace role</label>
            <select value={role} onChange={e => setRole(e.target.value as Member["role"])} className="mb-6 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-sm text-white outline-none">
              <option value="Member">Member</option>
              <option value="Admin">Admin</option>
            </select>
            <button className="w-full rounded-lg bg-violet-600 py-2.5 text-sm font-medium text-white hover:bg-violet-500">Send invitation</button>
          </form>
        </div>
      )}
    </div>
  );
}
