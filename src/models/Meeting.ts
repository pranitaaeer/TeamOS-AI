
import { Schema, models, model } from "mongoose";

const ActionItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    assignedTo: { type: String, default: null },
    dueDate: { type: Date, default: null },
    completed: { type: Boolean, default: false },
  },
  { _id: true }
);

const MeetingSchema = new Schema(
  {
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 3000 },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    meetingLink: { type: String, default: "", maxlength: 2000 },
    participants: [{ type: String }],
    createdBy: { type: String, required: true },
    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled"],
      default: "scheduled",
    },
    agenda: [{ type: String, maxlength: 500 }],
    summary: { type: String, default: "", maxlength: 30000 },
    transcript: { type: String, default: "", maxlength: 200000 },
    actionItems: [ActionItemSchema],
  },
  { timestamps: true }
);

MeetingSchema.index({ workspace: 1, startAt: -1 });
MeetingSchema.index({ workspace: 1, status: 1, startAt: 1 });

const Meeting = models.Meeting || model("Meeting", MeetingSchema);
export default Meeting;
