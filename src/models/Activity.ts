
import { Schema, models, model } from "mongoose";

const ActivitySchema = new Schema(
  {
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },
    user: { type: String, required: true },
    action: {
      type: String,
      required: true,
      enum: [
        "created",
        "updated",
        "deleted",
        "completed",
        "assigned",
        "invited",
        "joined",
        "commented",
        "uploaded",
        "scheduled",
      ],
    },
    entityType: {
      type: String,
      required: true,
      enum: [
        "workspace",
        "project",
        "task",
        "meeting",
        "document",
        "member",
      ],
    },
    entityId: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      required: true,
      maxlength: 1000,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

ActivitySchema.index({ workspace: 1, createdAt: -1 });
ActivitySchema.index({ workspace: 1, user: 1, createdAt: -1 });

const Activity = models.Activity || model("Activity", ActivitySchema);
export default Activity;
