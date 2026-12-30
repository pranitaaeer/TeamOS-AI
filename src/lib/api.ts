
import { headers } from "next/headers";
import { Types } from "mongoose";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WorkspaceMember from "@/models/WorkspaceMember";
import Workspace from "@/models/Workspace";

export async function getCurrentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user ?? null;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      ),
    };
  }

  return { user, response: null };
}

export function apiError(
  message: string,
  status = 400
) {
  return NextResponse.json(
    { success: false, message },
    { status }
  );
}

export function apiSuccess(
  data: unknown,
  status = 200
) {
  return NextResponse.json(
    { success: true, data },
    { status }
  );
}

export function isValidId(id: string) {
  return Types.ObjectId.isValid(id);
}

export function getPagination(searchParams: URLSearchParams) {
  const page = Math.max(
    1,
    Number(searchParams.get("page")) || 1
  );

  const limit = Math.min(
    100,
    Math.max(1, Number(searchParams.get("limit")) || 20)
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export async function getWorkspaceAccess(
  workspaceId: string,
  userId: string
) {
  if (!isValidId(workspaceId)) return null;

  await connectDB();

  const workspace = await Workspace.findById(workspaceId);

  if (!workspace) return null;

  const membership = await WorkspaceMember.findOne({
    workspace: workspaceId,
    user: userId,
    status: "active",
  });

  if (!membership) return null;

  return {
    workspace,
    membership,
    role: membership.role as "owner" | "admin" | "member",
  };
}

export function canManageWorkspace(role: string) {
  return role === "owner" || role === "admin";
}
