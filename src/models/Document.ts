
import { Schema, models, model } from "mongoose";

const DocumentSchema = new Schema(
  {
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    description: {
      type: String,
      default: "",
      maxlength: 3000,
    },
    fileUrl: {
      type: String,
      required: true,
      maxlength: 3000,
    },
    storageKey: {
      type: String,
      required: true,
      maxlength: 1000,
    },
    fileType: {
      type: String,
      required: true,
      maxlength: 150,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },
    uploadedBy: {
      type: String,
      required: true,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    isStarred: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

DocumentSchema.index({ workspace: 1, createdAt: -1 });
DocumentSchema.index({ workspace: 1, project: 1 });

const DocumentModel =
  models.WorkspaceDocument ||
  model("WorkspaceDocument", DocumentSchema);

export default DocumentModel;
