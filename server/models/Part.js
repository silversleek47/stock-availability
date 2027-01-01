import mongoose from "mongoose";

const wholeNumber = { validator: Number.isInteger, message: "{PATH} must be a whole number" };

const partSchema = new mongoose.Schema(
  {
    partNumber: { type: String, required: [true, "Part number is required"], unique: true, uppercase: true, trim: true, maxlength: 50 },
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 100 },
    category: { type: String, required: [true, "Category is required"], trim: true, maxlength: 50 },
    location: { type: String, trim: true, maxlength: 100, default: "" },
    reorderLevel: { type: Number, required: [true, "Reorder level is required"], min: [0, "Reorder level cannot be negative"], validate: wholeNumber, default: 0 },
    // Only the movement controller changes this.
    quantity: { type: Number, required: true, min: 0, validate: wholeNumber, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

partSchema.virtual("status").get(function () {
  if (this.quantity === 0) return "out";
  return this.quantity <= this.reorderLevel ? "low" : "ok";
});

export default mongoose.model("Part", partSchema);
