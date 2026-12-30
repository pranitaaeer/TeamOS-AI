
"use client";

import { authClient } from "@/lib/auth-client";
import { Loader2, UserCircle, Mail, ShieldCheck } from "lucide-react";

export default function SessionCheck() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#101117] p-4 text-sm text-zinc-400">
        <Loader2 size={16} className="animate-spin text-violet-400" />
        Loading session...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="rounded-xl border border-white/[0.07] bg-[#101117] p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-orange-500/10 p-2.5">
            <UserCircle size={20} className="text-orange-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              Not logged in
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Please sign in to access your workspace.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-violet-500/20 bg-gradient-to-br from-[#171329] to-[#101117] p-5">
      <div className="mb-4 flex items-center gap-2">
        <ShieldCheck size={18} className="text-emerald-400" />
        <span className="text-sm font-semibold text-white">
          Active Session
        </span>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <UserCircle size={17} className="text-violet-400" />
          <div>
            <p className="text-[10px] text-zinc-500">Name</p>
            <p className="text-sm font-medium text-zinc-200">
              {session.user.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Mail size={17} className="text-violet-400" />
          <div>
            <p className="text-[10px] text-zinc-500">Email address</p>
            <p className="text-sm font-medium text-zinc-200">
              {session.user.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
