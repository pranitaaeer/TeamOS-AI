
"use client";

import { Suspense, useState, type ReactNode } from "react";
import AppSidebar from "@/components/dashboard/app-sidebar";
import AppHeader from "@/components/dashboard/app-header";
import WorkspaceRealtime from "@/components/realtime/workspace-realtime";

export default function DashboardShell({
  children,
  activeWorkspaceId,
}: {
  children: ReactNode;
  activeWorkspaceId: string | null;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {activeWorkspaceId && (
        <WorkspaceRealtime workspaceId={activeWorkspaceId} />
      )}

      <Suspense
        fallback={
          <div className="fixed left-0 top-0 z-40 hidden h-screen w-[260px] bg-[#0d0e14] lg:block" />
        }
      >
        <AppSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </Suspense>

      <div className="lg:pl-65">
        <AppHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="min-h-screen p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
