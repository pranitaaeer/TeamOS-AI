
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WorkspaceMember from "@/models/WorkspaceMember";
import Project from "@/models/Project";

import { logActivity } from "@/lib/activity";
import { createNotification } from "@/lib/notifications";
import { broadcastWorkspaceEvent } from "@/lib/pusher";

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

    const body = await request.json();

    const {
      workspaceId,
      name,
      description,
      status,
      priority,
      startDate,
      dueDate,
      members,
    } = body;

    if (!workspaceId || !mongoose.isValidObjectId(workspaceId)) {
      return NextResponse.json(
        { message: "Valid workspace ID is required" },
        { status: 400 }
      );
    }

    if (!name?.trim()) {
      return NextResponse.json(
        { message: "Project name is required" },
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
        { message: "You are not a member of this workspace" },
        { status: 403 }
      );
    }

    const validStatuses = [
      "planning",
      "active",
      "on-hold",
      "completed",
    ];

    const validPriorities = ["low", "medium", "high", "urgent"];

    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid project status" },
        { status: 400 }
      );
    }

    if (priority && !validPriorities.includes(priority)) {
      return NextResponse.json(
        { message: "Invalid project priority" },
        { status: 400 }
      );
    }

    const projectMembers = Array.isArray(members)
      ? [...new Set(members)]
      : [];

    if (projectMembers.length > 0) {
      const validMembers = await WorkspaceMember.countDocuments({
        workspace: workspaceId,
        user: { $in: projectMembers },
        status: "active",
      });

      if (validMembers !== projectMembers.length) {
        return NextResponse.json(
          {
            message:
              "One or more project members are not active workspace members",
          },
          { status: 400 }
        );
      }
    }

    const project = await Project.create({
      workspace: workspaceId,
      name: name.trim(),
      description: description?.trim() || "",
      status: status || "planning",
      priority: priority || "medium",
      startDate: startDate || undefined,
      dueDate: dueDate || undefined,
      members: projectMembers,
      createdBy: session.user.id,
    });


await broadcastWorkspaceEvent(
  project.workspace.toString(),
  "project.created",
  {
    projectId: project._id.toString(),
    name: project.name,
  }
);

    // Activity log
    await logActivity({
      workspaceId: project.workspace.toString(),
      userId: session.user.id,
      action: "created",
      entityType: "project",
      entityId: project._id.toString(),
      description: `Created project ${project.name}`,
    });

    // Notify workspace members
    const workspaceMembers = await WorkspaceMember.find({
      workspace: project.workspace,
      status: "active",
      user: { $ne: session.user.id },
    }).select("user");

    await Promise.allSettled(
      workspaceMembers.map((member) =>
        createNotification({
          recipient: member.user,
          workspaceId: project.workspace.toString(),
          sender: session.user.id,
          title: "New project created",
          message: `${project.name} was added to your workspace.`,
          type: "project",
          link: `/projects/${project._id}`,
        })
      )
    );

    return NextResponse.json(
      {
        message: "Project created successfully",
        project,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create project error:", error);

    return NextResponse.json(
      { message: "Failed to create project" },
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

    const workspaceId =
      request.nextUrl.searchParams.get("workspaceId");

    if (!workspaceId || !mongoose.isValidObjectId(workspaceId)) {
      return NextResponse.json(
        { message: "Valid workspaceId query parameter is required" },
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
        { message: "You are not a member of this workspace" },
        { status: 403 }
      );
    }

    const projects = await Project.find({
      workspace: workspaceId,
    }).sort({ createdAt: -1 });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Get projects error:", error);

    return NextResponse.json(
      { message: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}
