
import { Schema, models, model } from "mongoose";

const NotificationSchema = new Schema(
  {
    recipient: { type: String, required: true, index: true },
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      default: null,
    },
    sender: { type: String, default: null },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, maxlength: 2000 },
    type: {
      type: String,
      enum: [
        "task",
        "project",
        "meeting",
        "comment",
        "invitation",
        "system",
      ],
      default: "system",
    },
    link: { type: String, default: "", maxlength: 1000 },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipient: 1, createdAt: -1 });
NotificationSchema.index({ recipient: 1, isRead: 1 });

const Notification =
  models.Notification || model("Notification", NotificationSchema);

export default Notification;
