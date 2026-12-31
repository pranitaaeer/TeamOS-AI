import { del } from "@vercel/blob";
import { NextRequest } from "next/server";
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
import { broadcastWorkspaceEvent } from "@/lib/pusher";

const updateSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  description: z.string().max(3000).optional(),
  isStarred: z.boolean().optional(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ documentId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { documentId } = await params;
    if (!isValidId(documentId)) return apiError("Invalid document ID");

    await connectDB();

    const document = await DocumentModel.findById(documentId);
    if (!document) return apiError("Document not found", 404);

    const access = await getWorkspaceAccess(
      document.workspace.toString(),
      user.id
    );

    if (!access) return apiError("Document not found", 404);

    return apiSuccess(document);
  } catch {
    return apiError("Failed to fetch document", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ documentId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { documentId } = await params;
    if (!isValidId(documentId)) return apiError("Invalid document ID");

    await connectDB();

    const document = await DocumentModel.findById(documentId);
    if (!document) return apiError("Document not found", 404);

    const access = await getWorkspaceAccess(
      document.workspace.toString(),
      user.id
    );

    if (!access) return apiError("Document not found", 404);

    if (
      document.uploadedBy !== user.id &&
      !["owner", "admin"].includes(access.role)
    ) {
      return apiError("You cannot update this document", 403);
    }

    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || "Invalid input");
    }

    Object.assign(document, parsed.data);
    await document.save();

    return apiSuccess(document);
  } catch {
    return apiError("Failed to update document", 500);
  }
}


export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ documentId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return apiError("Unauthorized", 401);

    const { documentId } = await params;
    if (!isValidId(documentId)) return apiError("Invalid document ID");

    await connectDB();

    const document = await DocumentModel.findById(documentId);
    if (!document) return apiError("Document not found", 404);

    const access = await getWorkspaceAccess(
      document.workspace.toString(),
      user.id
    );

    if (!access) return apiError("Document not found", 404);

    if (
      document.uploadedBy !== user.id &&
      !["owner", "admin"].includes(access.role)
    ) {
      return apiError("You cannot delete this document", 403);
    }

    // Delete file first. Keep metadata if storage deletion fails.
    await del(document.storageKey);

    await document.deleteOne();

    await broadcastWorkspaceEvent(
      document.workspace.toString(),
      "document.deleted",
      {
        documentId: document._id.toString(),
      }
    );

    return apiSuccess({ message: "Document deleted successfully" });
  } catch {
    return apiError("Failed to delete document", 500);
  }
}

