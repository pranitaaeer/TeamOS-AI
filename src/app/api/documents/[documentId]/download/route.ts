
import { NextRequest, NextResponse } from "next/server";
import { get } from "@vercel/blob";
import {
  apiError,
  getCurrentUser,
  getWorkspaceAccess,
  isValidId,
} from "@/lib/api";
import { connectDB } from "@/lib/db";
import DocumentModel from "@/models/Document";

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

    const document = await DocumentModel.findById(documentId).lean();
    if (!document) return apiError("Document not found", 404);

    const access = await getWorkspaceAccess(
      document.workspace.toString(),
      user.id
    );

    if (!access) return apiError("Document not found", 404);

    const result = await get(document.storageKey, {
      access: "private",
    });

    if (!result || result.statusCode !== 200 || !result.stream) {
      return apiError("File not found", 404);
    }

    const filename = document.name.replace(/["\r\n]/g, "");

    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return apiError("Failed to download document", 500);
  }
}
