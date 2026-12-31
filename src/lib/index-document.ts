
import mongoose from "mongoose";

import KnowledgeChunk from "@/models/KnowledgeChunk";
import {
  generateEmbedding,
  splitIntoChunks,
} from "@/lib/embeddings";

export async function indexDocumentText({
  workspaceId,
  documentId,
  text,
}: {
  workspaceId: string;
  documentId: string;
  text: string;
}) {
  const chunks = splitIntoChunks(text, 1200, 200);

  if (!chunks.length) {
    throw new Error("No document content to index");
  }

const records: {
  workspace: mongoose.Types.ObjectId;
  document: mongoose.Types.ObjectId;
  content: string;
  embedding: number[];
  chunkIndex: number;
}[] = [];

  // Process embeddings in small batches.
  for (let i = 0; i < chunks.length; i += 4) {
    const batch = chunks.slice(i, i + 4);

    const embeddings = await Promise.all(
      batch.map((chunk) =>
        generateEmbedding(chunk, "RETRIEVAL_DOCUMENT")
      )
    );

    batch.forEach((content, index) => {
      records.push({
        workspace: new mongoose.Types.ObjectId(workspaceId),
        document: new mongoose.Types.ObjectId(documentId),
        content,
        embedding: embeddings[index],
        chunkIndex: i + index,
      });
    });
  }

  // Replace old chunks only after all new embeddings succeed.
  await KnowledgeChunk.deleteMany({
    workspace: workspaceId,
    document: documentId,
  });

  await KnowledgeChunk.insertMany(records);

  return {
    chunksIndexed: records.length,
  };
}
