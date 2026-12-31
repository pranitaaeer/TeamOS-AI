
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Integration from "@/models/Integration";
import WorkspaceMember from "@/models/WorkspaceMember";
import { decryptToken } from "@/lib/integration-crypto";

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

    if (!workspaceId) {
      return NextResponse.json(
        { message: "Workspace ID is required" },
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
        { message: "Access denied" },
        { status: 403 }
      );
    }

    const integration = await Integration.findOne({
      workspace: workspaceId,
      user: session.user.id,
      provider: "github",
    }).select("+accessToken");

    if (!integration) {
      return NextResponse.json(
        { message: "GitHub is not connected" },
        { status: 404 }
      );
    }

    const accessToken = decryptToken(integration.accessToken);

    const response = await fetch(
      "https://api.github.com/user/repos?visibility=public&sort=updated&per_page=50",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { message: "GitHub API request failed" },
        { status: response.status }
      );
    }

    const repositories = await response.json();

    return NextResponse.json({
      repositories: repositories.map((repo: any) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        url: repo.html_url,
        description: repo.description,
        language: repo.language,
        stars: repo.stargazers_count,
        updatedAt: repo.updated_at,
      })),
    });
  } catch (error) {
    console.error("GitHub repositories error:", error);

    return NextResponse.json(
      { message: "Failed to fetch repositories" },
      { status: 500 }
    );
  }
}
