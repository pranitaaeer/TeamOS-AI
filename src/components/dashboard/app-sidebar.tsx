
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bot,
  CalendarDays,
  CheckSquare,
  ChevronDown,
  FolderKanban,
  LayoutDashboard,
  Layers3,
  Settings,
  Users,
  Files,
  X,
} from "lucide-react";

const navigation = [
  {
    label: "Workspace",
    items: [
      { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { name: "Workspaces", href: "/workspaces", icon: Layers3 },
      { name: "Projects", href: "/projects", icon: FolderKanban },
      { name: "Tasks", href: "/tasks", icon: CheckSquare },
    ],
  },
  {
    label: "Collaboration",
    items: [
      { name: "Team", href: "/team", icon: Users },
      { name: "Meetings", href: "/meetings", icon: CalendarDays },
      { name: "Documents", href: "/documents", icon: Files },
      { name: "Activity", href: "/activity", icon: Activity },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { name: "AI Assistant", href: "/assistant", icon: Bot },
    ],
  },
];

interface AppSidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export default function AppSidebar({
  open = false,
  onClose,
}: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <button
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-65 flex-col border-r border-white/[0.07] bg-[#0b0c12] transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-19 items-center justify-between border-b border-white/[0.07] px-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
              <Layers3 size={19} className="text-white" />
            </div>

            <span className="text-[19px] font-semibold tracking-tight text-white">
              TeamOS<span className="text-violet-400"> AI</span>
            </span>
          </Link>

          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace selector */}
        <div className="px-4 pt-6">
          <button className="flex w-full items-center justify-between rounded-xl border border-white/8 bg-white/3 p-3 transition hover:bg-white/6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-sm font-semibold text-indigo-300">
                A
              </div>

              <div className="text-left">
                <p className="text-sm font-medium text-zinc-200">
                  Acme Studio
                </p>
                <p className="text-xs text-zinc-500">
                  Free workspace
                </p>
              </div>
            </div>

            <ChevronDown size={16} className="text-zinc-500" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {navigation.map((section) => (
            <div key={section.label}>
              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                {section.label}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" &&
                      pathname.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all ${
                        active
                          ? "border border-violet-500/15 bg-violet-500/10 text-violet-300"
                          : "text-zinc-500 hover:bg-white/4 hover:text-zinc-200"
                      }`}
                    >
                      <Icon
                        size={17}
                        strokeWidth={active ? 2.2 : 1.8}
                      />
                      {item.name}

                      {item.name === "AI Assistant" && (
                        <span className="ml-auto rounded-md bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-violet-300">
                          AI
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-white/[0.07] p-4">
          <Link
            href="/settings"
            onClick={onClose}
            className={`mb-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${
              pathname === "/settings"
                ? "bg-violet-500/10 text-violet-300"
                : "text-zinc-500 hover:bg-white/4 hover:text-white"
            }`}
          >
            <Settings size={17} />
            Settings
          </Link>

          <div className="flex items-center gap-3 rounded-xl bg-white/3 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-fuchsia-600 text-xs font-semibold text-white">
              PA
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-zinc-200">
                Workspace Admin
              </p>
              <p className="truncate text-[10px] text-zinc-500">
                admin@acmestudio.com
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
