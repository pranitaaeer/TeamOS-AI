
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";
import { broadcastWorkspaceEvent } from "@/lib/pusher";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import WorkspaceMember from "@/models/WorkspaceMember";
import { logActivity } from "@/lib/activity";
import { createNotification } from "@/lib/notifications";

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

export async function PATCH(request: NextRequest, { params }: RouteContext) {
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

    const task = await Task.findById(taskId);

    if (!task) {
      return NextResponse.json(
        { message: "Task not found" },
        { status: 404 }
      );
    }

    const membership = await WorkspaceMember.findOne({
      workspace: task.workspace,
      user: session.user.id,
      status: "active",
    });

    if (!membership) {
      return NextResponse.json(
        { message: "You are not a member of this workspace" },
        { status: 403 }
      );
    }

    const body = await request.json();

    const allowedFields = [
      "title",
      "description",
      "status",
      "priority",
      "assignedTo",
      "dueDate",
      "labels",
      "subtasks",
    ];

    if (!Object.keys(body).some((key) => allowedFields.includes(key))) {
      return NextResponse.json(
        { message: "No valid fields provided" },
        { status: 400 }
      );
    }

    const previousStatus = task.status;
    const previousAssignee = task.assignedTo?.toString() || null;

    if ("title" in body) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { message: "Valid task title is required" },
          { status: 400 }
        );
      }

      task.title = body.title.trim();
    }

    if ("description" in body) {
      task.description = body.description?.trim() || "";
    }

    if ("status" in body) {
      if (!statuses.includes(body.status)) {
        return NextResponse.json(
          { message: "Invalid task status" },
          { status: 400 }
        );
      }

      task.status = body.status;
    }

    if ("priority" in body) {
      if (!priorities.includes(body.priority)) {
        return NextResponse.json(
          { message: "Invalid task priority" },
          { status: 400 }
        );
      }

      task.priority = body.priority;
    }

    if ("assignedTo" in body) {
      if (body.assignedTo === null || body.assignedTo === "") {
        task.assignedTo = undefined;
      } else {
        if (typeof body.assignedTo !== "string") {
          return NextResponse.json(
            { message: "Invalid assignee" },
            { status: 400 }
          );
        }

        const assignee = await WorkspaceMember.findOne({
          workspace: task.workspace,
          user: body.assignedTo,
          status: "active",
        });

        if (!assignee) {
          return NextResponse.json(
            { message: "Assignee must be an active workspace member" },
            { status: 400 }
          );
        }

        task.assignedTo = body.assignedTo;
      }
    }

    if ("dueDate" in body) {
      if (body.dueDate === null || body.dueDate === "") {
        task.dueDate = undefined;
      } else {
        const date = new Date(body.dueDate);

        if (Number.isNaN(date.getTime())) {
          return NextResponse.json(
            { message: "Invalid due date" },
            { status: 400 }
          );
        }

        task.dueDate = date;
      }
    }

    if ("labels" in body) {
      if (!Array.isArray(body.labels)) {
        return NextResponse.json(
          { message: "Labels must be an array" },
          { status: 400 }
        );
      }

      task.labels = body.labels;
    }

    if ("subtasks" in body) {
      if (!Array.isArray(body.subtasks)) {
        return NextResponse.json(
          { message: "Subtasks must be an array" },
          { status: 400 }
        );
      }

      task.subtasks = body.subtasks;
    }

    await task.save();
  
await broadcastWorkspaceEvent(
  task.workspace.toString(),
  "task.updated",
  {
    taskId: task._id.toString(),
    status: task.status,
  }
);


    const currentAssignee = task.assignedTo?.toString() || null;

    const activities = [
      logActivity({
        workspaceId: task.workspace.toString(),
        userId: session.user.id,
        action: "updated",
        entityType: "task",
        entityId: task._id.toString(),
        description: `Updated task ${task.title}`,
      }),
    ];

    if (previousStatus !== task.status) {
      activities.push(
        logActivity({
          workspaceId: task.workspace.toString(),
          userId: session.user.id,
          action: "updated",
          entityType: "task",
          entityId: task._id.toString(),
          description: `Changed task status to ${task.status}`,
        })
      );
    }

    if (
      currentAssignee &&
      currentAssignee !== previousAssignee &&
      currentAssignee !== session.user.id
    ) {
      activities.push(
        logActivity({
          workspaceId: task.workspace.toString(),
          userId: session.user.id,
          action: "assigned",
          entityType: "task",
          entityId: task._id.toString(),
          description: `Assigned ${task.title} to a team member`,
        })
      );

      activities.push(
        createNotification({
          recipient: currentAssignee,
          workspaceId: task.workspace.toString(),
          sender: session.user.id,
          title: "Task assigned to you",
          message: `You have been assigned "${task.title}".`,
          type: "task",
          link: `/tasks/${task._id}`,
        })
      );
    }

    await Promise.allSettled(activities);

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


await broadcastWorkspaceEvent(
  access.task.workspace.toString(),
  "task.deleted",
  {
    taskId: access.task._id.toString(),
  }
);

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
