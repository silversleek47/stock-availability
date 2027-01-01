import mongoose from "mongoose";

// One document for every change in stock. Movements are only ever added.
const movementSchema = new mongoose.Schema(
  {
    part: { type: mongoose.Schema.Types.ObjectId, ref: "Part", required: true, index: true },
    // Copied from the part, so the history still reads correctly if the part is deleted.
    partName: { type: String, required: true },
    partNumber: { type: String, required: true },
    type: { type: String, enum: ["received", "sold", "used"], required: true },
    quantity: { type: Number, required: true, min: 1 },
    stockAfter: { type: Number, required: true, min: 0 },
    party: { type: String, trim: true, maxlength: 100, default: "" },
    note: { type: String, trim: true, maxlength: 200, default: "" },
    userName: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);
movementSchema.index({ createdAt: -1 });

export default mongoose.model("Movement", movementSchema);
