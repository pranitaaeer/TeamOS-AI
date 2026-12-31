
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import crypto from "crypto";

import { connectDB } from "@/lib/db";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
  getPagination,
  getWorkspaceAccess,
  isValidId,
} from "@/lib/api";

import Workspace from "@/models/Workspace";
import WorkspaceMember from "@/models/WorkspaceMember";
import WorkspaceInvitation from "@/models/WorkspaceInvitation";
import { sendWorkspaceInvitation } from "@/lib/email";
import { broadcastWorkspaceEvent } from "@/lib/pusher";

const inviteSchema = z.object({
  email: z.string().email().max(254),
  role: z.enum(["admin", "member"]).default("member"),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { workspaceId } = await params;

    if (!isValidId(workspaceId)) {
      return apiError("Invalid workspace ID");
    }

    const access = await getWorkspaceAccess(workspaceId, user.id);
    if (!access) return apiError("Workspace not found", 404);

    await connectDB();

    const { page, limit, skip } = getPagination(
      request.nextUrl.searchParams
    );

    const memberFilter = {
      workspace: workspaceId,
      status: "active" as const,
    };

    const [members, total, invitations] = await Promise.all([
      WorkspaceMember.find(memberFilter)
        .select("user role joinedAt createdAt")
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      WorkspaceMember.countDocuments(memberFilter),

      WorkspaceInvitation.find({
        workspace: workspaceId,
        status: "pending",
        expiresAt: { $gt: new Date() },
      })
        .select("email role status expiresAt createdAt")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    // Better Auth's default MongoDB user collection is "user".
    const userIds = members.map((member) => member.user);
    const userObjectIds = userIds
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    const userRecords =
      userObjectIds.length && mongoose.connection.db
        ? await mongoose.connection.db
            .collection("user")
            .find({ _id: { $in: userObjectIds } })
            .project({ name: 1, email: 1, image: 1 })
            .toArray()
        : [];

    const userMap = new Map(
      userRecords.map((record) => [
        String(record._id),
        {
          name: record.name || "",
          email: record.email || "",
          image: record.image || "",
        },
      ])
    );

    const enrichedMembers = members.map((member) => ({
      ...member,
      user: {
        id: member.user,
        name: userMap.get(member.user)?.name || "Team member",
        email: userMap.get(member.user)?.email || "",
        image: userMap.get(member.user)?.image || "",
      },
    }));

    return apiSuccess({
      members: enrichedMembers,
      pendingInvitations: invitations,
      currentUserRole: access.role,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Fetch team members error:", error);
    return apiError("Failed to fetch team members", 500);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { workspaceId } = await params;

    if (!isValidId(workspaceId)) {
      return apiError("Invalid workspace ID");
    }

    const access = await getWorkspaceAccess(workspaceId, user.id);
    if (!access) return apiError("Workspace not found", 404);

    if (!["owner", "admin"].includes(access.role)) {
      return apiError("You cannot invite members", 403);
    }

    const body = inviteSchema.safeParse(await request.json());

    if (!body.success) {
      return apiError(
        body.error.issues[0]?.message || "Invalid input"
      );
    }

    const email = body.data.email.toLowerCase();

    await connectDB();

    const workspace = await Workspace.findById(workspaceId).select("name");

    if (!workspace) {
      return apiError("Workspace not found", 404);
    }

    const existingInvite = await WorkspaceInvitation.findOne({
      workspace: workspaceId,
      email,
      status: "pending",
      expiresAt: { $gt: new Date() },
    });

    if (existingInvite) {
      return apiError("An active invitation already exists", 409);
    }

    const rawToken = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const invitation = await WorkspaceInvitation.create({
      workspace: workspaceId,
      email,
      role: body.data.role,
      tokenHash,
      invitedBy: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const appUrl = (
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    ).replace(/\/$/, "");

    const inviteUrl = `${appUrl}/invite/${rawToken}`;

    let emailSent = false;

    try {
      await sendWorkspaceInvitation({
        email: invitation.email,
        workspaceName: workspace.name,
        inviteUrl,
        inviterName: user.name || "TeamOS AI User",
      });

      emailSent = true;
    } catch (error) {
      console.error("Invitation email error:", error);
    }

    return NextResponse.json({
      message: emailSent
        ? "Invitation sent successfully"
        : "Invitation created, but email could not be sent",
      invitation,
      inviteUrl,
      emailSent,
    });
  } catch (error) {
    console.error("Create invitation error:", error);
    return apiError("Failed to create invitation", 500);
  }
}
