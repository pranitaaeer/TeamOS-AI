
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Workspace from "@/models/Workspace";
import WorkspaceMember from "@/models/WorkspaceMember";
import Project from "@/models/Project";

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

    const name = body.name?.trim();

    if (!name) {
      return NextResponse.json(
        { message: "Workspace name is required" },
        { status: 400 }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        { message: "Workspace name cannot exceed 100 characters" },
        { status: 400 }
      );
    }

    await connectDB();

    const workspace = await Workspace.create({
      name,
      description: body.description?.trim() || "",
      owner: session.user.id,
      type: body.type === "personal" ? "personal" : "team",
      visibility:
        body.visibility === "public" ? "public" : "private",
    });

    await WorkspaceMember.create({
      workspace: workspace._id,
      user: session.user.id,
      role: "owner",
      status: "active",
      joinedAt: new Date(),
    });

    return NextResponse.json(
      {
        message: "Workspace created successfully",
        workspace,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create workspace error:", error);

    return NextResponse.json(
      { message: "Failed to create workspace" },
      { status: 500 }
    );
  }
}

export async function GET() {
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

    await connectDB();

    const memberships = await WorkspaceMember.find({
      user: session.user.id,
      status: "active",
    }).select("workspace role");

    const workspaceIds = memberships.map(
      (membership) => membership.workspace
    );

    const workspaces = await Workspace.find({
      $or: [
        { owner: session.user.id },
        { _id: { $in: workspaceIds } },
      ],
    }).sort({ createdAt: -1 });

    const membershipMap = new Map(
      memberships.map((membership) => [
        membership.workspace.toString(),
        membership.role,
      ])
    );

    const workspaceData = await Promise.all(
      workspaces.map(async (workspace) => {
        const workspaceId = workspace._id;

        const [members, projects] = await Promise.all([
          WorkspaceMember.countDocuments({
            workspace: workspaceId,
            status: "active",
          }),
          Project.countDocuments({
            workspace: workspaceId,
          }),
        ]);

        return {
          ...workspace.toObject(),
          role:
            membershipMap.get(workspaceId.toString()) ||
            (workspace.owner.toString() === session.user.id
              ? "owner"
              : "member"),
          members,
          projects,
        };
      })
    );

    return NextResponse.json({
      workspaces: workspaceData,
    });
  } catch (error) {
    console.error("Get workspaces error:", error);

    return NextResponse.json(
      { message: "Failed to fetch workspaces" },
      { status: 500 }
    );
  }
}
