
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import WorkspaceMember from "@/models/WorkspaceMember";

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

    const dependencies = await Task.find({
      _id: { $in: task.dependsOn },
    }).select("title status priority dueDate");

    return NextResponse.json({ dependencies });
  } catch (error) {
    console.error("Fetch dependencies error:", error);

    return NextResponse.json(
      { message: "Failed to fetch dependencies" },
      { status: 500 }
    );
  }
}

export async function PUT(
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

    if (
      !Array.isArray(body.dependsOn) ||
      !body.dependsOn.every(
        (id: unknown) =>
          typeof id === "string" &&
          mongoose.Types.ObjectId.isValid(id)
      )
    ) {
      return NextResponse.json(
        { message: "dependsOn must be an array of valid task IDs" },
        { status: 400 }
      );
    }

    const dependencyIds = [
      ...new Set(body.dependsOn as string[]),
    ];

    await connectDB();

    const task = await getTaskAccess(taskId, session.user.id);

    if (!task) {
      return NextResponse.json(
        { message: "Task not found or access denied" },
        { status: 404 }
      );
    }

    if (dependencyIds.includes(taskId)) {
      return NextResponse.json(
        { message: "A task cannot depend on itself" },
        { status: 400 }
      );
    }

    const dependencies = await Task.find({
      _id: { $in: dependencyIds },
      workspace: task.workspace,
      project: task.project,
    }).select("_id dependsOn");

    if (dependencies.length !== dependencyIds.length) {
      return NextResponse.json(
        {
          message:
            "All dependencies must belong to the same workspace and project",
        },
        { status: 400 }
      );
    }

    // Build the existing dependency graph.
    const allTasks = await Task.find({
      workspace: task.workspace,
      project: task.project,
    }).select("_id dependsOn");

    const graph = new Map<string, string[]>();

    for (const item of allTasks) {
      graph.set(
        item._id.toString(),
        item.dependsOn.map((id) => id.toString())
      );
    }

    // Replace current task dependencies in the graph.
    graph.set(taskId, dependencyIds);

    // Check whether any dependency leads back to current task.
    function createsCycle(startId: string): boolean {
      const visited = new Set<string>();
      const stack = [startId];

      while (stack.length > 0) {
        const current = stack.pop()!;

        if (current === taskId) {
          return true;
        }

        if (visited.has(current)) continue;

        visited.add(current);

        const nextTasks = graph.get(current) ?? [];
        stack.push(...nextTasks);
      }

      return false;
    }

    for (const dependencyId of dependencyIds) {
      if (createsCycle(dependencyId)) {
        return NextResponse.json(
          { message: "Circular task dependency is not allowed" },
          { status: 400 }
        );
      }
    }

    task.dependsOn = dependencyIds.map(
      (id) => new mongoose.Types.ObjectId(id)
    );

    await task.save();

    const updatedDependencies = await Task.find({
      _id: { $in: task.dependsOn },
    }).select("title status priority dueDate");

    return NextResponse.json({
      message: "Task dependencies updated successfully",
      dependencies: updatedDependencies,
    });
  } catch (error) {
    console.error("Update dependencies error:", error);

    return NextResponse.json(
      { message: "Failed to update dependencies" },
      { status: 500 }
    );
  }
}
