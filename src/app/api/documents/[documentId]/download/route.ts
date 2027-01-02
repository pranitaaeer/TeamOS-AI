
import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import { readFile } from "node:fs/promises";

import {
  apiError,
  getCurrentUser,
  getWorkspaceAccess,
  isValidId,
} from "@/lib/api";

import { connectDB } from "@/lib/db";
import DocumentModel from "@/models/Document";

const STORAGE_DIR = path.join(
  process.cwd(),
  "storage",
  "documents"
);

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ documentId: string }> }
) {
  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return apiError("Unauthorized", 401);
    }

    // 2. Validate document ID
    const { documentId } = await params;

    if (!isValidId(documentId)) {
      return apiError("Invalid document ID", 400);
    }

    await connectDB();

    // 3. Find document
    const document = await DocumentModel.findById(documentId).lean();

    if (!document) {
      return apiError("Document not found", 404);
    }

    // 4. Check workspace access
    const access = await getWorkspaceAccess(
      document.workspace.toString(),
      user.id
    );

    if (!access) {
      return apiError("Document not found", 404);
    }

    // 5. Validate storage key
    const storageKey = document.storageKey;

    if (!storageKey || path.isAbsolute(storageKey)) {
      return apiError("Invalid file storage path", 400);
    }

    const filePath = path.resolve(STORAGE_DIR, storageKey);

    const normalizedRoot = path.resolve(STORAGE_DIR) + path.sep;

    if (!filePath.startsWith(normalizedRoot)) {
      return apiError("Invalid file storage path", 400);
    }

    // 6. Read local file
    let fileBuffer: Buffer;

    try {
      fileBuffer = await readFile(filePath);
    } catch {
      return apiError("File not found in local storage", 404);
    }

    // 7. Prepare download response
    const filename = document.name.replace(/["\r\n]/g, "");

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          document.fileType || "application/octet-stream",

        "Content-Disposition":
          `attachment; filename="${filename}"`,

        "Content-Length": fileBuffer.length.toString(),

        "Cache-Control": "private, no-store",

        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("DOCUMENT DOWNLOAD API ERROR:", error);

    return apiError(
      process.env.NODE_ENV === "development"
        ? error instanceof Error
          ? error.message
          : "Unknown download error"
        : "Failed to download document",
      500
    );
  }
}
