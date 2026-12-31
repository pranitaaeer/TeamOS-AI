
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Task from "@/models/Task";
import WorkspaceMember from "@/models/WorkspaceMember";
import { generateAIResponse } from "@/lib/ai";

export const runtime = "nodejs";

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

    const { workspaceId } = await request.json();

    if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
      return NextResponse.json(
        { message: "Invalid workspace ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const membership = await WorkspaceMember.findOne({
      workspace: workspaceId,
      user: session.user.id,
      status: "active",
    });

    if (!membership) {
      return NextResponse.json(
        { message: "Workspace access denied" },
        { status: 403 }
      );
    }

    const tasks = await Task.find({
      workspace: workspaceId,
    })
      .select(
        "title status priority assignedTo dueDate dependsOn"
      )
      .limit(300)
      .lean();

    const now = new Date();

    const overdue = tasks.filter(
      (task) =>
        task.dueDate &&
        new Date(task.dueDate) < now &&
        task.status !== "completed"
    );

    const unassigned = tasks.filter(
      (task) =>
        !task.assignedTo &&
        task.status !== "completed"
    );

    const urgent = tasks.filter(
      (task) =>
        task.priority === "urgent" &&
        task.status !== "completed"
    );

    const blocked = tasks.filter((task) => {
      if (!task.dependsOn?.length) return false;

      return task.dependsOn.some((dependencyId) => {
        const dependency = tasks.find(
          (item) =>
            item._id.toString() === dependencyId.toString()
        );

        return dependency && dependency.status !== "completed";
      });
    });

    const report = {
      totalTasks: tasks.length,
      completedTasks: tasks.filter(
        (task) => task.status === "completed"
      ).length,
      overdueTasks: overdue.map((task) => task.title),
      unassignedTasks: unassigned.map((task) => task.title),
      urgentTasks: urgent.map((task) => task.title),
      blockedTasks: blocked.map((task) => task.title),
    };

    const aiResult = await generateAIResponse(
      [
        {
          role: "user",
          content: `Analyze this workspace report and give practical recommendations:\n${JSON.stringify(report)}`,
        },
      ],
      `You are TeamOS AI project health agent.
Analyze task health, deadlines, blockers and workload.
Return:
1. Overall project health.
2. Main risks.
3. Immediate priorities.
4. Actionable recommendations.
Do not invent data. Use only the supplied report.`
    );

    return NextResponse.json({
      report,
      insights: aiResult.content,
      provider: aiResult.provider,
    });
  } catch (error) {
    console.error("Project insights error:", error);

    return NextResponse.json(
      { message: "Failed to generate project insights" },
      { status: 500 }
    );
  }
}
