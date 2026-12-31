
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IIntegration extends Document {
  workspace: mongoose.Types.ObjectId;
  user: string;
  provider: "github" | "google-calendar";
  accountId: string;
  accountName: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  scopes: string[];
  createdAt: Date;
  updatedAt: Date;
}

const integrationSchema = new Schema<IIntegration>(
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
    provider: {
      type: String,
      enum: ["github", "google-calendar"],
      required: true,
    },
    accountId: {
      type: String,
      required: true,
    },
    accountName: {
      type: String,
      required: true,
    },
    accessToken: {
      type: String,
      required: true,
      select: false,
    },
    refreshToken: {
      type: String,
      select: false,
    },
    expiresAt: Date,
    scopes: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

integrationSchema.index(
  { workspace: 1, user: 1, provider: 1 },
  { unique: true }
);

const Integration: Model<IIntegration> =
  mongoose.models.Integration ||
  mongoose.model<IIntegration>("Integration", integrationSchema);

export default Integration;
