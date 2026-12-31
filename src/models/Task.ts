
import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITask extends Document {
  workspace: mongoose.Types.ObjectId;
  project: mongoose.Types.ObjectId;
  title: string;
  description: string;
  status: "todo" | "in-progress" | "in-review" | "completed";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo?: string | null | undefined;
  createdBy: string;
  dueDate?: Date;
  labels: string[];
  subtasks: {
    title: string;
    completed: boolean;
  }[];
  dependsOn: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: ["todo", "in-progress", "in-review", "completed"],
      default: "todo",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    assignedTo: {
      type: String,
      default: null,
    },

    createdBy: {
      type: String,
      required: true,
    },

    dueDate: Date,

    labels: {
      type: [String],
      default: [],
    },

    subtasks: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        completed: {
          type: Boolean,
          default: false,
        },
      },
    ],

    dependsOn: [
      {
        type: Schema.Types.ObjectId,
        ref: "Task",
      },
    ],
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ workspace: 1, project: 1 });
taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ dueDate: 1 });

const Task: Model<ITask> =
  mongoose.models.Task ||
  mongoose.model<ITask>("Task", taskSchema);

export default Task;
