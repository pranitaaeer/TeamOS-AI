
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProject extends Document {
  workspace: mongoose.Types.ObjectId;
  name: string;
  description: string;
  status: "planning" | "active" | "on-hold" | "completed";
  priority: "low" | "medium" | "high" | "urgent";
  startDate?: Date;
  dueDate?: Date;
  members: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: ["planning", "active", "on-hold", "completed"],
      default: "planning",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    startDate: Date,
    dueDate: Date,

    members: {
      type: [String],
      default: [],
    },

    createdBy: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ workspace: 1, createdAt: -1 });

const Project: Model<IProject> =
  mongoose.models.Project ||
  mongoose.model<IProject>("Project", projectSchema);

export default Project;
