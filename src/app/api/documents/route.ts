
import { NextRequest } from "next/server";
import { z } from "zod";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
  getPagination,
  getWorkspaceAccess,
  isValidId,
} from "@/lib/api";
import { connectDB } from "@/lib/db";
import DocumentModel from "@/models/Document";
import Project from "@/models/Project";

const createSchema = z.object({
  workspaceId: z.string(),
  name: z.string().trim().min(1).max(255),
  description: z.string().max(3000).optional().default(""),
  fileUrl: z.string().url().max(3000),
  storageKey: z.string().min(1).max(1000),
  fileType: z.string().min(1).max(150),
  fileSize: z.number().int().positive().max(100 * 1024 * 1024),
  projectId: z.string().optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const params = request.nextUrl.searchParams;
    const workspaceId = params.get("workspaceId");

    if (!workspaceId || !isValidId(workspaceId)) {
      return apiError("Valid workspaceId is required");
    }

    const access = await getWorkspaceAccess(workspaceId, user.id);
    if (!access) return apiError("Workspace not found", 404);

    await connectDB();

    const { page, limit, skip } = getPagination(params);
    const filter: Record<string, unknown> = { workspace: workspaceId };

    const projectId = params.get("projectId");
    if (projectId) {
      if (!isValidId(projectId)) return apiError("Invalid project ID");
      filter.project = projectId;
    }

    if (params.get("starred") === "true") {
      filter.isStarred = true;
    }

    const [documents, total] = await Promise.all([
      DocumentModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      DocumentModel.countDocuments(filter),
    ]);

    return apiSuccess({
      documents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch {
    return apiError("Failed to fetch documents", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const parsed = createSchema.safeParse(await request.json());
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid input");
    }

    const data = parsed.data;

    if (!isValidId(data.workspaceId)) return apiError("Invalid workspace ID");

    const access = await getWorkspaceAccess(data.workspaceId, user.id);
    if (!access) return apiError("Workspace not found", 404);

    await connectDB();

    if (data.projectId) {
      if (!isValidId(data.projectId)) return apiError("Invalid project ID");

      const project = await Project.findOne({
        _id: data.projectId,
        workspace: data.workspaceId,
      });

      if (!project) return apiError("Project not found", 404);
    }

    const document = await DocumentModel.create({
      workspace: data.workspaceId,
      name: data.name,
      description: data.description,
      fileUrl: data.fileUrl,
      storageKey: data.storageKey,
      fileType: data.fileType,
      fileSize: data.fileSize,
      uploadedBy: user.id,
      project: data.projectId || null,
    });

    return apiSuccess(document, 201);
  } catch {
    return apiError("Failed to create document", 500);
  }
}
