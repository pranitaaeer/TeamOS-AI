
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Project from "@/models/Project";
import Task from "@/models/Task";
import WorkspaceMember from "@/models/WorkspaceMember";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ projectId: string }>;
}

async function getProjectAccess(projectId: string, userId: string) {
  const project = await Project.findById(projectId);

  if (!project) {
    return null;
  }

  const membership = await WorkspaceMember.findOne({
    workspace: project.workspace,
    user: userId,
    status: "active",
  });

  if (!membership) {
    return null;
  }

  return { project, membership };
}

export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { projectId } = await params;

    if (!mongoose.isValidObjectId(projectId)) {
      return NextResponse.json(
        { message: "Invalid project ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const access = await getProjectAccess(projectId, session.user.id);

    if (!access) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      project: access.project,
    });
  } catch (error) {
    console.error("Get project error:", error);

    return NextResponse.json(
      { message: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { projectId } = await params;

    if (!mongoose.isValidObjectId(projectId)) {
      return NextResponse.json(
        { message: "Invalid project ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const access = await getProjectAccess(projectId, session.user.id);

    if (!access) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    if (!["owner", "admin"].includes(access.membership.role) &&
        access.project.createdBy !== session.user.id) {
      return NextResponse.json(
        { message: "You don't have permission to update this project" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim() || body.name.trim().length > 150) {
        return NextResponse.json(
          { message: "Project name must be between 1 and 150 characters" },
          { status: 400 }
        );
      }

      updates.name = body.name.trim();
    }

    if (body.description !== undefined) {
      updates.description = String(body.description).trim();
    }

    if (body.status !== undefined) {
      if (!["planning", "active", "on-hold", "completed"].includes(body.status)) {
        return NextResponse.json(
          { message: "Invalid project status" },
          { status: 400 }
        );
      }

      updates.status = body.status;
    }

    if (body.priority !== undefined) {
      if (!["low", "medium", "high", "urgent"].includes(body.priority)) {
        return NextResponse.json(
          { message: "Invalid project priority" },
          { status: 400 }
        );
      }

      updates.priority = body.priority;
    }

    if (body.startDate !== undefined) {
      updates.startDate = body.startDate || null;
    }

    if (body.dueDate !== undefined) {
      updates.dueDate = body.dueDate || null;
    }

    if (body.members !== undefined) {
      if (!Array.isArray(body.members) || body.members.some((id: unknown) => typeof id !== "string")) {
        return NextResponse.json(
          { message: "Invalid project members" },
          { status: 400 }
        );
      }

      const uniqueMembers = [...new Set(body.members as string[])];

      const validMembers = await WorkspaceMember.countDocuments({
        workspace: access.project.workspace,
        user: { $in: uniqueMembers },
        status: "active",
      });

      if (validMembers !== uniqueMembers.length) {
        return NextResponse.json(
          { message: "All project members must belong to this workspace" },
          { status: 400 }
        );
      }

      updates.members = uniqueMembers;
    }

    const project = await Project.findByIdAndUpdate(
      projectId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    console.error("Update project error:", error);

    return NextResponse.json(
      { message: "Failed to update project" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { projectId } = await params;

    if (!mongoose.isValidObjectId(projectId)) {
      return NextResponse.json(
        { message: "Invalid project ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const access = await getProjectAccess(projectId, session.user.id);

    if (!access) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    if (access.project.createdBy !== session.user.id &&
        access.membership.role !== "owner") {
      return NextResponse.json(
        { message: "Only the project creator or workspace owner can delete this project" },
        { status: 403 }
      );
    }

    await Task.deleteMany({ project: access.project._id });
    await access.project.deleteOne();

    return NextResponse.json({
      message: "Project and its tasks deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    return NextResponse.json(
      { message: "Failed to delete project" },
      { status: 500 }
    );
  }
}
