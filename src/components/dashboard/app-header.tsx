
"use client";

import {
  Bell,
  Menu,
  Search,
  Command,
} from "lucide-react";

interface AppHeaderProps {
  onMenuClick: () => void;
}

export default function AppHeader({
  onMenuClick,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-19 items-center justify-between border-b border-white/[0.07] bg-[#0b0c12]/90 px-4 backdrop-blur-xl sm:px-7">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="text-zinc-400 transition hover:text-white lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div className="hidden items-center gap-2 rounded-lg border border-white/8 bg-white/2.5 px-3 py-2 sm:flex sm:w-70">
          <Search size={16} className="text-zinc-500" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-full bg-transparent text-xs text-white outline-none placeholder:text-zinc-600"
          />
          <span className="flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-zinc-500">
            <Command size={10} /> K
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
        >
          <Bell size={19} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-violet-400" />
        </button>

        <div className="h-7 w-px bg-white/8" />

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-fuchsia-600 text-xs font-semibold text-white">
          PA
        </div>
      </div>
    </header>
  );
}
