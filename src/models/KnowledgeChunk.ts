
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IKnowledgeChunk extends Document {
  workspace: mongoose.Types.ObjectId;
  document: mongoose.Types.ObjectId;
  content: string;
  embedding: number[];
  chunkIndex: number;
  createdAt: Date;
}

const knowledgeChunkSchema = new Schema<IKnowledgeChunk>(
  {
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    document: {
      type: Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },

    content: {
      type: String,
      required: true,
    },

    embedding: {
      type: [Number],
      required: true,
      select: false,
    },

    chunkIndex: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

knowledgeChunkSchema.index({
  workspace: 1,
  document: 1,
  chunkIndex: 1,
});

const KnowledgeChunk: Model<IKnowledgeChunk> =
  mongoose.models.KnowledgeChunk ||
  mongoose.model<IKnowledgeChunk>(
    "KnowledgeChunk",
    knowledgeChunkSchema
  );

export default KnowledgeChunk;
