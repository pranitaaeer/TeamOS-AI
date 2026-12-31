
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
  params: Promise<{
    taskId: string;
    commentId: string;
  }>;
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

    const { taskId, commentId } = await params;

    if (
      !mongoose.Types.ObjectId.isValid(taskId) ||
      !mongoose.Types.ObjectId.isValid(commentId)
    ) {
      return NextResponse.json(
        { message: "Invalid ID" },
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
        { message: "Access denied" },
        { status: 403 }
      );
    }

    const comment = await TaskComment.findOne({
      _id: commentId,
      task: task._id,
      user: session.user.id,
    });

    if (!comment) {
      return NextResponse.json(
        { message: "Comment not found or you cannot edit it" },
        { status: 404 }
      );
    }

    comment.content = content;
    comment.editedAt = new Date();

    await comment.save();

    await broadcastWorkspaceEvent(
      task.workspace.toString(),
      "comment.updated",
      {
        taskId: task._id.toString(),
        commentId: comment._id.toString(),
      }
    );

    return NextResponse.json({
      message: "Comment updated successfully",
      comment,
    });
  } catch (error) {
    console.error("Update comment error:", error);

    return NextResponse.json(
      { message: "Failed to update comment" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const { taskId, commentId } = await params;

    if (
      !mongoose.Types.ObjectId.isValid(taskId) ||
      !mongoose.Types.ObjectId.isValid(commentId)
    ) {
      return NextResponse.json(
        { message: "Invalid ID" },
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
        { message: "Access denied" },
        { status: 403 }
      );
    }

    const comment = await TaskComment.findOne({
      _id: commentId,
      task: task._id,
    });

    if (!comment) {
      return NextResponse.json(
        { message: "Comment not found" },
        { status: 404 }
      );
    }

    const canDelete =
      comment.user === session.user.id ||
      membership.role === "owner" ||
      membership.role === "admin";

    if (!canDelete) {
      return NextResponse.json(
        { message: "You cannot delete this comment" },
        { status: 403 }
      );
    }

    await comment.deleteOne();

    await broadcastWorkspaceEvent(
      task.workspace.toString(),
      "comment.deleted",
      {
        taskId: task._id.toString(),
        commentId: comment._id.toString(),
      }
    );

    return NextResponse.json({
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("Delete comment error:", error);

    return NextResponse.json(
      { message: "Failed to delete comment" },
      { status: 500 }
    );
  }
}
