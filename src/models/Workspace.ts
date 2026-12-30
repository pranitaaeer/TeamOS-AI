
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IWorkspace extends Document {
  name: string;
  description?: string;
  owner: string;
  type: "personal" | "team";
  visibility: "private" | "public";
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

const workspaceSchema = new Schema<IWorkspace>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    owner: {
      type: String,
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["personal", "team"],
      default: "team",
    },

    visibility: {
      type: String,
      enum: ["private", "public"],
      default: "private",
    },

    avatar: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

workspaceSchema.index({ owner: 1 });

const Workspace: Model<IWorkspace> =
  mongoose.models.Workspace ||
  mongoose.model<IWorkspace>("Workspace", workspaceSchema);

export default Workspace;
