
import mongoose, { Schema, Document, Model } from "mongoose";

interface IOAuthState extends Document {
  stateHash: string;
  provider: "github" | "google-calendar";
  workspace: mongoose.Types.ObjectId;
  user: string;
  expiresAt: Date;
}

const oauthStateSchema = new Schema<IOAuthState>({
  stateHash: {
    type: String,
    required: true,
    unique: true,
  },
  provider: {
    type: String,
    enum: ["github", "google-calendar"],
    required: true,
  },
  workspace: {
    type: Schema.Types.ObjectId,
    ref: "Workspace",
    required: true,
  },
  user: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    expires: 0,
  },
});

const OAuthState: Model<IOAuthState> =
  mongoose.models.OAuthState ||
  mongoose.model<IOAuthState>("OAuthState", oauthStateSchema);

export default OAuthState;
