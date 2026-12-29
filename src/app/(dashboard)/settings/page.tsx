
"use client";

import { useState } from "react";
import {
  User, Bell, Shield, Palette, Save,
  Check, GitBranch, CalendarDays
} from "lucide-react";

type Tab = "Profile" | "Notifications" | "Security" | "Integrations";

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("Profile");
  const [name, setName] = useState("Pranita");
  const [email, setEmail] = useState("pranita@example.com");
  const [role, setRole] = useState("Full Stack Developer");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [taskNotifications, setTaskNotifications] = useState(true);
  const [meetingNotifications, setMeetingNotifications] = useState(false);
  const [saved, setSaved] = useState(false);

  const tabs = [
    { name: "Profile" as Tab, icon: User },
    { name: "Notifications" as Tab, icon: Bell },
    { name: "Security" as Tab, icon: Shield },
    { name: "Integrations" as Tab, icon: GitBranch },
  ];

  function saveSettings() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm text-zinc-500">Workspace / Settings</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">Settings</h1>
        <p className="mt-1 text-sm text-zinc-400">Manage your account and workspace preferences.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
          {tabs.map(item => {
            const Icon = item.icon;
            return <button key={item.name} onClick={() => setTab(item.name)} className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm ${tab === item.name ? "bg-violet-500/15 text-violet-300" : "text-zinc-400 hover:bg-white/5 hover:text-white"}`}><Icon size={17} />{item.name}</button>;
          })}
        </nav>

        <div className="rounded-2xl border border-white/[0.07] bg-[#11121a] p-5 sm:p-7">
          {tab === "Profile" && <>
            <h2 className="text-lg font-semibold text-white">Profile information</h2>
            <p className="mt-1 text-sm text-zinc-500">Update your personal details.</p>
            <div className="mt-7 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-500/20 text-xl font-semibold text-violet-300">{name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}</div>
              <div><p className="font-medium text-white">Profile avatar</p><p className="mt-1 text-xs text-zinc-500">Avatar upload will be available later.</p></div>
            </div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <label className="text-sm text-zinc-300">Full name<input value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-white outline-none focus:border-violet-500" /></label>
              <label className="text-sm text-zinc-300">Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-white outline-none focus:border-violet-500" /></label>
              <label className="text-sm text-zinc-300 sm:col-span-2">Job title<input value={role} onChange={e => setRole(e.target.value)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#0b0c12] px-3 py-2.5 text-white outline-none focus:border-violet-500" /></label>
            </div>
          </>}

          {tab === "Notifications" && <>
            <h2 className="text-lg font-semibold text-white">Notification preferences</h2>
            <p className="mt-1 text-sm text-zinc-500">Choose which updates you want to receive.</p>
            {[
              ["Email notifications", "Receive important updates by email.", emailNotifications, setEmailNotifications],
              ["Task updates", "Get notified about task assignments and changes.", taskNotifications, setTaskNotifications],
              ["Meeting reminders", "Receive reminders before scheduled meetings.", meetingNotifications, setMeetingNotifications],
            ].map(([title, description, checked, setter]) => <div key={String(title)} className="flex items-center justify-between gap-4 border-b border-white/[0.06] py-5"><div><p className="text-sm font-medium text-white">{String(title)}</p><p className="mt-1 text-xs text-zinc-500">{String(description)}</p></div><button onClick={() => (setter as (v: boolean) => void)(!checked)} className={`h-6 w-11 rounded-full p-1 transition ${checked ? "bg-violet-600" : "bg-zinc-700"}`}><span className={`block h-4 w-4 rounded-full bg-white transition ${checked ? "translate-x-5" : ""}`} /></button></div>)}
          </>}

          {tab === "Security" && <>
            <h2 className="text-lg font-semibold text-white">Security</h2>
            <p className="mt-1 text-sm text-zinc-500">Manage account security options.</p>
            <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#171822] p-4"><div className="flex items-center gap-3"><Shield className="text-violet-400" size={20} /><div><p className="text-sm font-medium text-white">Password and authentication</p><p className="mt-1 text-xs text-zinc-500">Password updates and multi-factor authentication will be configured with the auth system.</p></div></div></div>
            <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#171822] p-4"><p className="text-sm font-medium text-white">Active sessions</p><p className="mt-1 text-xs text-zinc-500">Session management will be available after authentication integration.</p></div>
          </>}

          {tab === "Integrations" && <>
            <h2 className="text-lg font-semibold text-white">Integrations</h2>
            <p className="mt-1 text-sm text-zinc-500">Connect your favorite tools to TeamOS.</p>
            {[
              { name: "GitHub", detail: "Connect repositories and development activity.", icon: GitBranch },
              { name: "Google Calendar", detail: "Sync events and meeting schedules.", icon: CalendarDays },
            ].map(item => { const Icon = item.icon; return <div key={item.name} className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#171822] p-4"><div className="flex items-center gap-3"><Icon size={22} className="text-zinc-300" /><div><p className="text-sm font-medium text-white">{item.name}</p><p className="mt-1 text-xs text-zinc-500">{item.detail}</p></div></div><span className="rounded-full bg-zinc-500/10 px-3 py-1 text-xs text-zinc-400">Not connected</span></div>; })}
          </>}
          <div className="mt-8 flex justify-end border-t border-white/[0.06] pt-5">
            <button onClick={saveSettings} className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500">{saved ? <Check size={16} /> : <Save size={16} />}{saved ? "Saved locally" : "Save changes"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
