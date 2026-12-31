
import { NextRequest } from "next/server";
import { put, del } from "@vercel/blob";
import { z } from "zod";
import {
  apiError,
  apiSuccess,
  getCurrentUser,
  getWorkspaceAccess,
  isValidId,
} from "@/lib/api";
import { connectDB } from "@/lib/db";
import DocumentModel from "@/models/Document";
import Project from "@/models/Project";
import { logActivity } from "@/lib/activity";
import { extractDocumentText } from "@/lib/document-extractor";
import { indexDocumentText } from "@/lib/index-document";
import { broadcastWorkspaceEvent } from "@/lib/pusher";
import crypto from "node:crypto";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 4 * 1024 * 1024;

const allowedTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const metadataSchema = z.object({
  workspaceId: z.string(),
  projectId: z.string().optional(),
  description: z.string().max(3000).optional(),
});

export async function POST(request: NextRequest) {
  let uploadedUrl: string | null = null;

  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const formData = await request.formData();

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return apiError("Please select a file");
    }

    if (!file.size || file.size > MAX_FILE_SIZE) {
      return apiError("File must be smaller than 4 MB");
    }

    if (!allowedTypes.has(file.type)) {
      return apiError("This file type is not supported");
    }

    const parsed = metadataSchema.safeParse({
      workspaceId: formData.get("workspaceId"),
      projectId: formData.get("projectId") || undefined,
      description: formData.get("description") || "",
    });

    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid input");
    }

    const { workspaceId, projectId, description } = parsed.data;

    if (!isValidId(workspaceId)) return apiError("Invalid workspace ID");

    const access = await getWorkspaceAccess(workspaceId, user.id);
    if (!access) return apiError("Workspace not found", 404);

    await connectDB();

    if (projectId) {
      if (!isValidId(projectId)) return apiError("Invalid project ID");

      const project = await Project.findOne({
        _id: projectId,
        workspace: workspaceId,
      });

      if (!project) return apiError("Project not found", 404);
    }

    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(-150);

    const blob = await put(
      `workspaces/${workspaceId}/${crypto.randomUUID()}-${safeName}`,
      file,
      {
        access: "private",
        addRandomSuffix: true,
        contentType: file.type,
      }
    );

    uploadedUrl = blob.url;

    const document = await DocumentModel.create({
      workspace: workspaceId,
      name: file.name.slice(0, 255),
      description,
      fileUrl: blob.url,
      storageKey: blob.pathname,
      fileType: file.type,
      fileSize: file.size,
      uploadedBy: user.id,
      project: projectId || null,
    });

    await broadcastWorkspaceEvent(
      document.workspace.toString(),
      "document.uploaded",
      {
        documentId: document._id.toString(),
      }
    );

    await logActivity({
      workspaceId,
      userId: user.id,
      action: "uploaded",
      entityType: "document",
      entityId: document._id.toString(),
      description: `Uploaded ${document.name}`,
    });
    let indexing = {
  status: "skipped",
  chunksIndexed: 0,
};

try {
  const extracted = await extractDocumentText(
    Buffer.from(await file.arrayBuffer()),
    file.name,
    file.type
  );

  const result = await indexDocumentText({
    workspaceId: workspaceId.toString(),
    documentId: document._id.toString(),
    text: extracted.text,
  });

  indexing = {
    status: extracted.truncated ? "truncated" : "completed",
    chunksIndexed: result.chunksIndexed,
  };
} catch (error) {
  console.error("Document indexing error:", error);

  indexing = {
    status: "failed",
    chunksIndexed: 0,
  };
}
    return apiSuccess(document, 201);
  } catch {
    // Avoid leaving an orphaned blob if metadata creation failed.
    if (uploadedUrl) {
      try {
        await del(uploadedUrl);
      } catch {
        // Cleanup can be retried operationally.
      }
    }

    return apiError("Document upload failed", 500);
  }
}
