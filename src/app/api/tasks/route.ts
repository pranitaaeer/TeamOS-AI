
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import Project from "@/models/Project";
import WorkspaceMember from "@/models/WorkspaceMember";
import { logActivity } from "@/lib/activity";
import { createNotification } from "@/lib/notifications";
import { broadcastWorkspaceEvent } from "@/lib/pusher";

export const runtime = "nodejs";

const statuses = ["todo", "in-progress", "in-review", "completed"];
const priorities = ["low", "medium", "high", "urgent"];

export async function POST(request: NextRequest) {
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

    const body = await request.json();

    const {
      projectId,
      title,
      description,
      status,
      priority,
      assignedTo,
      dueDate,
      labels,
      subtasks,
    } = body;

    if (!projectId || !mongoose.isValidObjectId(projectId)) {
      return NextResponse.json(
        { message: "Valid project ID is required" },
        { status: 400 }
      );
    }

    if (!title?.trim()) {
      return NextResponse.json(
        { message: "Task title is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const project = await Project.findById(projectId);

    if (!project) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    const membership = await WorkspaceMember.findOne({
      workspace: project.workspace,
      user: session.user.id,
      status: "active",
    });

    if (!membership) {
      return NextResponse.json(
        { message: "You are not a member of this workspace" },
        { status: 403 }
      );
    }

    if (status && !statuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid task status" },
        { status: 400 }
      );
    }

    if (priority && !priorities.includes(priority)) {
      return NextResponse.json(
        { message: "Invalid task priority" },
        { status: 400 }
      );
    }

    if (assignedTo) {
      const assignee = await WorkspaceMember.findOne({
        workspace: project.workspace,
        user: assignedTo,
        status: "active",
      });

      if (!assignee) {
        return NextResponse.json(
          { message: "Assignee must be an active workspace member" },
          { status: 400 }
        );
      }
    }

    const task = await Task.create({
      workspace: project.workspace,
      project: project._id,
      title: title.trim(),
      description: description?.trim() || "",
      status: status || "todo",
      priority: priority || "medium",
      assignedTo: assignedTo || null,
      createdBy: session.user.id,
      dueDate: dueDate || undefined,
      labels: Array.isArray(labels) ? labels : [],
      subtasks: Array.isArray(subtasks) ? subtasks : [],
    });


await broadcastWorkspaceEvent(
  task.workspace.toString(),
  "task.created",
  {
    taskId: task._id.toString(),
    title: task.title,
  }
);

    // Log task creation
    await logActivity({
      workspaceId: task.workspace.toString(),
      userId: session.user.id,
      action: "created",
      entityType: "task",
      entityId: task._id.toString(),
      description: `Created task ${task.title}`,
    });

    // Notify assignee
    if (task.assignedTo && task.assignedTo !== session.user.id) {
      await createNotification({
        recipient: task.assignedTo,
        workspaceId: task.workspace.toString(),
        sender: session.user.id,
        title: "New task assigned",
        message: `You have been assigned "${task.title}".`,
        type: "task",
        link: `/tasks/${task._id}`,
      });

      await logActivity({
        workspaceId: task.workspace.toString(),
        userId: session.user.id,
        action: "assigned",
        entityType: "task",
        entityId: task._id.toString(),
        description: `Assigned ${task.title} to a team member`,
      });
    }

    return NextResponse.json(
      {
        message: "Task created successfully",
        task,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create task error:", error);

    return NextResponse.json(
      { message: "Failed to create task" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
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

    const projectId = request.nextUrl.searchParams.get("projectId");
    const workspaceId = request.nextUrl.searchParams.get("workspaceId");

    if (
      (!projectId && !workspaceId) ||
      (projectId && !mongoose.isValidObjectId(projectId)) ||
      (workspaceId && !mongoose.isValidObjectId(workspaceId))
    ) {
      return NextResponse.json(
        { message: "Provide a valid projectId or workspaceId" },
        { status: 400 }
      );
    }

    await connectDB();

    let query: Record<string, unknown> = {};

    if (projectId) {
      const project = await Project.findById(projectId);

      if (!project) {
        return NextResponse.json(
          { message: "Project not found" },
          { status: 404 }
        );
      }

      const membership = await WorkspaceMember.findOne({
        workspace: project.workspace,
        user: session.user.id,
        status: "active",
      });

      if (!membership) {
        return NextResponse.json(
          { message: "You are not a member of this workspace" },
          { status: 403 }
        );
      }

      query.project = project._id;
    } else {
      const membership = await WorkspaceMember.findOne({
        workspace: workspaceId,
        user: session.user.id,
        status: "active",
      });

      if (!membership) {
        return NextResponse.json(
          { message: "You are not a member of this workspace" },
          { status: 403 }
        );
      }

      query.workspace = workspaceId;
    }

    const tasks = await Task.find(query).sort({
      createdAt: -1,
    });

    return NextResponse.json({ tasks });
  } catch (error) {
    console.error("Get tasks error:", error);

    return NextResponse.json(
      { message: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}
