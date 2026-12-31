
import KnowledgeChunk from "@/models/KnowledgeChunk";
import { generateEmbedding, cosineSimilarity } from "@/lib/embeddings";

export async function getRelevantContext(
  workspaceId: string,
  query: string
) {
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

  return chunks
    .map((chunk) => ({
      content: chunk.content,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .filter((item) => item.score > 0.35)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.content);
}
