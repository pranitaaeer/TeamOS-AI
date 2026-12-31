
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import mongoose from "mongoose";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import WorkspaceMember from "@/models/WorkspaceMember";
import KnowledgeChunk from "@/models/KnowledgeChunk";
import {
  generateEmbedding,
  cosineSimilarity,
} from "@/lib/embeddings";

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
    const { workspaceId, query } = body;

    if (
      !mongoose.Types.ObjectId.isValid(workspaceId) ||
      typeof query !== "string" ||
      !query.trim() ||
      query.length > 2000
    ) {
      return NextResponse.json(
        { message: "Valid workspace and query are required" },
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

    const queryEmbedding = await generateEmbedding(
  query,
  "RETRIEVAL_QUERY"
);

    const chunks = await KnowledgeChunk.find({
      workspace: workspaceId,
    })
      .select("+embedding")
      .limit(5000)
      .lean();

    const results = chunks
      .map((chunk) => ({
        documentId: chunk.document,
        content: chunk.content,
        chunkIndex: chunk.chunkIndex,
        score: cosineSimilarity(
          queryEmbedding,
          chunk.embedding
        ),
      }))
      .filter((item) => item.score > 0.35)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Knowledge search error:", error);

    return NextResponse.json(
      { message: "Knowledge search failed" },
      { status: 500 }
    );
  }
}
