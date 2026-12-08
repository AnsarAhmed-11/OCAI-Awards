import mongoose from "mongoose";

const nominationSchema = new mongoose.Schema(
  {
    nominationId: { type: String, required: true, unique: true, index: true },
    nominationType: { type: String, enum: ["self", "someone"], required: true },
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
    nomineeAge: { type: Number, required: true, min: 1, max: 120 },
    ageGroup: { type: String, required: true, enum: ["child", "teen", "adult"] },
    mobileNumber: { type: String, required: true, trim: true },
    socialMediaUrl: { type: String, trim: true, default: "" },
    biography: { type: String, required: true, trim: true, minlength: 40 },
    guardian: {
      name: { type: String, trim: true },
      relationship: { type: String, trim: true },
      mobileNumber: { type: String, trim: true },
      email: { type: String, lowercase: true, trim: true },
    },
    organization: {
      type: String,
      trim: true,
    },
    reason: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    adminRemarks: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

// One nomination per user per award
nominationSchema.index(
  { award: 1, submittedBy: 1 },
  { unique: true }
);
nominationSchema.pre("validate", function (next) {
  if (this.nomineeAge >= 8 && this.nomineeAge <= 17) {
    const guardian = this.guardian || {};
    if (!guardian.name || !guardian.relationship || !guardian.mobileNumber || !guardian.email) {
      this.invalidate("guardian", "Guardian information is required for nominees aged 8-17");
    }
  }
  next();
});

export default mongoose.model("Nomination", nominationSchema);
