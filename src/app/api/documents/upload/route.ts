
import { NextRequest } from "next/server";
import { z } from "zod";
import crypto from "node:crypto";
import path from "node:path";
import { mkdir, writeFile, unlink } from "node:fs/promises";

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

const MAX_FILE_SIZE = 4 * 1024 * 1024;

const STORAGE_DIR = path.join(process.cwd(), "storage", "documents");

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
  workspaceId: z.string().min(1, "Workspace ID is required"),
  projectId: z.string().optional(),
  description: z.string().max(3000).optional(),
});

export async function POST(request: NextRequest) {
  let uploadedPath: string | null = null;
  let documentCreated = false;

  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return apiError("Unauthorized", 401);
    }

    // 2. Read form data
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return apiError("Please select a valid file", 400);
    }

    // 3. Validate file
    if (file.size === 0) {
      return apiError("The selected file is empty", 400);
    }

    if (file.size > MAX_FILE_SIZE) {
      return apiError("File must be smaller than 4 MB", 400);
    }

    if (!allowedTypes.has(file.type)) {
      return apiError("This file type is not supported", 400);
    }

    // 4. Validate metadata
    const parsed = metadataSchema.safeParse({
      workspaceId: formData.get("workspaceId"),
      projectId: formData.get("projectId") || undefined,
      description: formData.get("description") || "",
    });

    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message || "Invalid input",
        400
      );
    }

    const { workspaceId, projectId, description } = parsed.data;

    if (!isValidId(workspaceId)) {
      return apiError("Invalid workspace ID", 400);
    }

    await connectDB();

    // 5. Workspace access
    const access = await getWorkspaceAccess(workspaceId, user.id);

    if (!access) {
      return apiError("Workspace not found or access denied", 404);
    }

    // 6. Validate project
    if (projectId) {
      if (!isValidId(projectId)) {
        return apiError("Invalid project ID", 400);
      }

      const project = await Project.findOne({
        _id: projectId,
        workspace: workspaceId,
      });

      if (!project) {
        return apiError("Project not found", 404);
      }
    }

    // 7. Prepare local storage path
    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(-150);

    const fileName = `${crypto.randomUUID()}-${safeName}`;

    const storageKey = `${workspaceId}/${fileName}`;

    const workspaceStorageDir = path.join(
      STORAGE_DIR,
      workspaceId
    );

    uploadedPath = path.join(
      workspaceStorageDir,
      fileName
    );

    // 8. Create directory and save file locally
    await mkdir(workspaceStorageDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());

    await writeFile(uploadedPath, buffer);

    // 9. Create MongoDB document
    const document = await DocumentModel.create({
      workspace: workspaceId,
      name: file.name.slice(0, 255),
      description: description || "",
      fileUrl: `/api/documents/${workspaceId}/${fileName}`,
      storageKey,
      fileType: file.type,
      fileSize: file.size,
      uploadedBy: user.id,
      project: projectId || null,
    });

    documentCreated = true;

    // 10. Broadcast event
    try {
      await broadcastWorkspaceEvent(
        workspaceId,
        "document.uploaded",
        {
          documentId: document._id.toString(),
        }
      );
    } catch (error) {
      console.error("Document broadcast error:", error);
    }

    // 11. Log activity
    try {
      await logActivity({
        workspaceId,
        userId: user.id,
        action: "uploaded",
        entityType: "document",
        entityId: document._id.toString(),
        description: `Uploaded ${document.name}`,
      });
    } catch (error) {
      console.error("Document activity logging error:", error);
    }

    // 12. Extract and index document text
    let indexing = {
      status: "skipped",
      chunksIndexed: 0,
    };

    try {
      const extracted = await extractDocumentText(
        buffer,
        file.name,
        file.type
      );

      if (extracted.text?.trim()) {
        const result = await indexDocumentText({
          workspaceId,
          documentId: document._id.toString(),
          text: extracted.text,
        });

        indexing = {
          status: extracted.truncated ? "truncated" : "completed",
          chunksIndexed: result.chunksIndexed,
        };
      }
    } catch (error) {
      console.error("Document indexing error:", error);

      indexing = {
        status: "failed",
        chunksIndexed: 0,
      };
    }

    // 13. Return success
    return apiSuccess(
      {
        document,
        indexing,
      },
      201
    );
  } catch (error) {
    console.error("DOCUMENT UPLOAD API ERROR:", error);

    // Cleanup local file if MongoDB document was not created
    if (uploadedPath && !documentCreated) {
      try {
        await unlink(uploadedPath);
      } catch (cleanupError) {
        console.error("Local file cleanup error:", cleanupError);
      }
    }

    const message =
      error instanceof Error
        ? error.message
        : "Unknown document upload error";

    return apiError(
      process.env.NODE_ENV === "development"
        ? message
        : "Document upload failed",
      500
    );
  }
}
