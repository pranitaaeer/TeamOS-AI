
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IWorkspaceMember extends Document {
  workspace: Types.ObjectId;
  user: string;
  role: "owner" | "admin" | "member";
  status: "pending" | "active" | "removed";
  invitedBy?: string;
  joinedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const workspaceMemberSchema = new Schema<IWorkspaceMember>(
  {
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    user: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["owner", "admin", "member"],
      default: "member",
    },

    status: {
      type: String,
      enum: ["pending", "active", "removed"],
      default: "pending",
    },

    invitedBy: {
      type: String,
    },

    joinedAt: Date,
  },
  {
    timestamps: true,
  }
);

workspaceMemberSchema.index(
  { workspace: 1, user: 1 },
  { unique: true }
);

const WorkspaceMember: Model<IWorkspaceMember> =
  mongoose.models.WorkspaceMember ||
  mongoose.model<IWorkspaceMember>(
    "WorkspaceMember",
    workspaceMemberSchema
  );

export default WorkspaceMember;
