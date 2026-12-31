
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WorkspaceMember from "@/models/WorkspaceMember";
import DocumentModel from "@/models/Document";
import KnowledgeChunk from "@/models/KnowledgeChunk";
import {
  generateEmbedding,
  splitIntoChunks,
} from "@/lib/embeddings";

export const runtime = "nodejs";
export const maxDuration = 60;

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
    const { workspaceId, documentId, text } = body;

    if (
      !mongoose.Types.ObjectId.isValid(workspaceId) ||
      !mongoose.Types.ObjectId.isValid(documentId)
    ) {
      return NextResponse.json(
        { message: "Invalid workspace or document ID" },
        { status: 400 }
      );
    }

    if (
      typeof text !== "string" ||
      !text.trim() ||
      text.length > 50000
    ) {
      return NextResponse.json(
        { message: "Document text is required (maximum 50,000 characters)" },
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
        { message: "Workspace access denied" },
        { status: 403 }
      );
    }

    const document = await DocumentModel.findOne({
      _id: documentId,
      workspace: workspaceId,
    });

    if (!document) {
      return NextResponse.json(
        { message: "Document not found" },
        { status: 404 }
      );
    }

    const chunks = splitIntoChunks(text);

    if (!chunks.length) {
      return NextResponse.json(
        { message: "No readable text found" },
        { status: 400 }
      );
    }

    const records = [];

    for (let i = 0; i < chunks.length; i++) {
      const embedding = await generateEmbedding(chunks[i]);

      records.push({
        workspace: new mongoose.Types.ObjectId(workspaceId),
        document: document._id,
        content: chunks[i],
        embedding,
        chunkIndex: i,
      });
    }

    // Replace existing chunks only after all embeddings succeed.
    await KnowledgeChunk.deleteMany({
      workspace: workspaceId,
      document: documentId,
    });

    await KnowledgeChunk.insertMany(records);

    return NextResponse.json({
      message: "Document indexed successfully",
      chunksIndexed: records.length,
    });
  } catch (error) {
    console.error("Document indexing error:", error);

    return NextResponse.json(
      { message: "Failed to index document" },
      { status: 500 }
    );
  }
}
