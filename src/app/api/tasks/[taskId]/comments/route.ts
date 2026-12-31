
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import TaskComment from "@/models/TaskComment";
import WorkspaceMember from "@/models/WorkspaceMember";
import { broadcastWorkspaceEvent } from "@/lib/pusher";

interface RouteContext {
  params: Promise<{ taskId: string }>;
}

async function getTaskAccess(taskId: string, userId: string) {
  const task = await Task.findById(taskId);

  if (!task) return null;

  const membership = await WorkspaceMember.findOne({
    workspace: task.workspace,
    user: userId,
    status: "active",
  });

  if (!membership) return null;

  return task;
}

export async function GET(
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

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json(
        { message: "Invalid task ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const task = await getTaskAccess(taskId, session.user.id);

    if (!task) {
      return NextResponse.json(
        { message: "Task not found or access denied" },
        { status: 404 }
      );
    }

    const comments = await TaskComment.find({
      task: task._id,
    }).sort({ createdAt: 1 });

    return NextResponse.json({ comments });
  } catch (error) {
    console.error("Fetch comments error:", error);

    return NextResponse.json(
      { message: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

export async function POST(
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

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json(
        { message: "Invalid task ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const content =
      typeof body.content === "string" ? body.content.trim() : "";

    if (!content || content.length > 5000) {
      return NextResponse.json(
        { message: "Comment must contain 1 to 5000 characters" },
        { status: 400 }
      );
    }

    await connectDB();

    const task = await getTaskAccess(taskId, session.user.id);

    if (!task) {
      return NextResponse.json(
        { message: "Task not found or access denied" },
        { status: 404 }
      );
    }

    const comment = await TaskComment.create({
      task: task._id,
      workspace: task.workspace,
      user: session.user.id,
      content,
    });


await broadcastWorkspaceEvent(
  comment.workspace.toString(),
  "comment.created",
  {
    taskId: comment.task.toString(),
    commentId: comment._id.toString(),
  }
);

    return NextResponse.json(
      {
        message: "Comment added successfully",
        comment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create comment error:", error);

    return NextResponse.json(
      { message: "Failed to add comment" },
      { status: 500 }
    );
  }
}
