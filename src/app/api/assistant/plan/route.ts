
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Project from "@/models/Project";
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

    const { workspaceId, projectId, goal } =
      await request.json();

    if (
      !mongoose.Types.ObjectId.isValid(workspaceId) ||
      !mongoose.Types.ObjectId.isValid(projectId) ||
      typeof goal !== "string" ||
      !goal.trim() ||
      goal.length > 2000
    ) {
      return NextResponse.json(
        { message: "Valid workspace, project and goal are required" },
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

    const project = await Project.findOne({
      _id: projectId,
      workspace: workspaceId,
    });

    if (!project) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    const existingTasks = await Task.find({
      project: projectId,
    })
      .select("title status priority")
      .limit(100)
      .lean();

    const result = await generateAIResponse(
      [
        {
          role: "user",
          content: `
Project: ${project.name}
Goal: ${goal}

Existing tasks:
${JSON.stringify(existingTasks)}

Create a practical task plan.
Return valid JSON only, using this structure:
{
  "summary": "short explanation",
  "tasks": [
    {
      "title": "task title",
      "description": "task description",
      "priority": "low | medium | high | urgent",
      "order": 1
    }
  ]
}
Create at most 10 tasks.
Do not include tasks that already exist.
`,
        },
      ],
      "You are a project planning agent. Return only valid JSON. Do not claim tasks have been created."
    );

    let plan;

    try {
      const cleaned = result.content
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();

      plan = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { message: "AI returned an invalid plan. Please try again." },
        { status: 502 }
      );
    }

    if (
      !plan ||
      !Array.isArray(plan.tasks) ||
      plan.tasks.length > 10
    ) {
      return NextResponse.json(
        { message: "AI returned an invalid task plan" },
        { status: 502 }
      );
    }

    const validPriorities = ["low", "medium", "high", "urgent"];

    plan.tasks = plan.tasks
      .filter(
        (task: any) =>
          typeof task.title === "string" &&
          task.title.trim() &&
          task.title.length <= 200
      )
      .map((task: any, index: number) => ({
        title: task.title.trim(),
        description:
          typeof task.description === "string"
            ? task.description.slice(0, 2000)
            : "",
        priority: validPriorities.includes(task.priority)
          ? task.priority
          : "medium",
        order: index + 1,
      }));

    return NextResponse.json({
      message: "Task plan generated. Review before creating tasks.",
      plan,
      provider: result.provider,
    });
  } catch (error) {
    console.error("AI planning error:", error);

    return NextResponse.json(
      { message: "Failed to generate task plan" },
      { status: 500 }
    );
  }
}
