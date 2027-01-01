
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WorkspaceMember from "@/models/WorkspaceMember";
import DashboardShell from "@/components/dashboard/dashboard-shell";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  await connectDB();

  const membership = await WorkspaceMember.findOne({
    user: session.user.id,
    status: "active",
  });

  return (
    <DashboardShell
      activeWorkspaceId={membership?.workspace ? String(membership.workspace) : null}
    >
      {children}
    </DashboardShell>
  );
}
