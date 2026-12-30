
import mongoose, { Schema, models, model } from "mongoose";

const WorkspaceInvitationSchema = new Schema(
  {
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["admin", "member"],
      default: "member",
    },
    tokenHash: {
      type: String,
      required: true,
      select: false,
    },
    invitedBy: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "revoked", "expired"],
      default: "pending",
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

WorkspaceInvitationSchema.index(
  { workspace: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "pending" },
  }
);

WorkspaceInvitationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const WorkspaceInvitation =
  models.WorkspaceInvitation ||
  model("WorkspaceInvitation", WorkspaceInvitationSchema);

export default WorkspaceInvitation;
