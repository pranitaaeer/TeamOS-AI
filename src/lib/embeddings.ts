
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});


export async function generateEmbedding(
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" =
    "RETRIEVAL_DOCUMENT"
) {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
    config: {
      taskType,
      outputDimensionality: 768,
    },
  });

  const values = response.embeddings?.[0]?.values;

  if (!values?.length) {
    throw new Error("Failed to generate embedding");
  }

  return values;
}


export function splitIntoChunks(
  text: string,
  chunkSize = 1200,
  overlap = 200
) {
  const cleanText = text.replace(/\s+/g, " ").trim();

  if (!cleanText) return [];

  const chunks: string[] = [];

  let start = 0;

  while (start < cleanText.length) {
    const end = Math.min(start + chunkSize, cleanText.length);

    chunks.push(cleanText.slice(start, end));

    if (end === cleanText.length) break;

    start = end - overlap;
  }

  return chunks;
}

export function cosineSimilarity(
  a: number[],
  b: number[]
) {
  if (a.length !== b.length || !a.length) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (!normA || !normB) return 0;

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
