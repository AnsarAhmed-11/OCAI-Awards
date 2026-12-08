import mongoose from "mongoose";

const nominationSchema = new mongoose.Schema(
  {
    award: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Award",
      required: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    nomineeName: {
      type: String,
      required: true,
      trim: true,
    },
    nomineeEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    organization: {
      type: String,
      trim: true,
    },
    reason: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// One nomination per user per award
nominationSchema.index(
  { award: 1, submittedBy: 1 },
  { unique: true }
);

export default mongoose.model("Nomination", nominationSchema);
