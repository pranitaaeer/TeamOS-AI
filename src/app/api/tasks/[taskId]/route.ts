
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import WorkspaceMember from "@/models/WorkspaceMember";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ taskId: string }>;
}

const statuses = ["todo", "in-progress", "in-review", "completed"];
const priorities = ["low", "medium", "high", "urgent"];

async function getTaskAccess(taskId: string, userId: string) {
  const task = await Task.findById(taskId);

  if (!task) return null;

  const membership = await WorkspaceMember.findOne({
    workspace: task.workspace,
    user: userId,
    status: "active",
  });

  if (!membership) return null;

  return { task, membership };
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

    const { taskId } = await params;

    if (!mongoose.isValidObjectId(taskId)) {
      return NextResponse.json(
        { message: "Invalid task ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const access = await getTaskAccess(taskId, session.user.id);

    if (!access) {
      return NextResponse.json(
        { message: "Task not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ task: access.task });
  } catch (error) {
    console.error("Get task error:", error);

    return NextResponse.json(
      { message: "Failed to fetch task" },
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

    const { taskId } = await params;

    if (!mongoose.isValidObjectId(taskId)) {
      return NextResponse.json(
        { message: "Invalid task ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const access = await getTaskAccess(taskId, session.user.id);

    if (!access) {
      return NextResponse.json(
        { message: "Task not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (body.title !== undefined) {
      if (
        typeof body.title !== "string" ||
        !body.title.trim() ||
        body.title.trim().length > 200
      ) {
        return NextResponse.json(
          { message: "Task title must be between 1 and 200 characters" },
          { status: 400 }
        );
      }

      updates.title = body.title.trim();
    }

    if (body.description !== undefined) {
      updates.description = String(body.description).trim();
    }

    if (body.status !== undefined) {
      if (!statuses.includes(body.status)) {
        return NextResponse.json(
          { message: "Invalid task status" },
          { status: 400 }
        );
      }

      updates.status = body.status;
    }

    if (body.priority !== undefined) {
      if (!priorities.includes(body.priority)) {
        return NextResponse.json(
          { message: "Invalid task priority" },
          { status: 400 }
        );
      }

      updates.priority = body.priority;
    }

    if (body.assignedTo !== undefined) {
      if (body.assignedTo === null || body.assignedTo === "") {
        updates.assignedTo = null;
      } else {
        const assignee = await WorkspaceMember.findOne({
          workspace: access.task.workspace,
          user: body.assignedTo,
          status: "active",
        });

        if (!assignee) {
          return NextResponse.json(
            { message: "Assignee must be an active workspace member" },
            { status: 400 }
          );
        }

        updates.assignedTo = body.assignedTo;
      }
    }

    if (body.dueDate !== undefined) {
      updates.dueDate = body.dueDate || null;
    }

    if (body.labels !== undefined) {
      if (!Array.isArray(body.labels) || body.labels.some((label: unknown) => typeof label !== "string")) {
        return NextResponse.json(
          { message: "Labels must be an array of strings" },
          { status: 400 }
        );
      }

      updates.labels = body.labels;
    }

    if (body.subtasks !== undefined) {
      if (
        !Array.isArray(body.subtasks) ||
        body.subtasks.some(
          (subtask: { title?: unknown; completed?: unknown }) =>
            typeof subtask.title !== "string" ||
            (subtask.completed !== undefined &&
              typeof subtask.completed !== "boolean")
        )
      ) {
        return NextResponse.json(
          { message: "Invalid subtasks" },
          { status: 400 }
        );
      }

      updates.subtasks = body.subtasks;
    }

    const task = await Task.findByIdAndUpdate(
      taskId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    console.error("Update task error:", error);

    return NextResponse.json(
      { message: "Failed to update task" },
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

    const { taskId } = await params;

    if (!mongoose.isValidObjectId(taskId)) {
      return NextResponse.json(
        { message: "Invalid task ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const access = await getTaskAccess(taskId, session.user.id);

    if (!access) {
      return NextResponse.json(
        { message: "Task not found" },
        { status: 404 }
      );
    }

    const canDelete =
      access.task.createdBy === session.user.id ||
      ["owner", "admin"].includes(access.membership.role);

    if (!canDelete) {
      return NextResponse.json(
        { message: "You don't have permission to delete this task" },
        { status: 403 }
      );
    }

    await access.task.deleteOne();

    return NextResponse.json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error);

    return NextResponse.json(
      { message: "Failed to delete task" },
      { status: 500 }
    );
  }
}
