import mongoose from "mongoose";
import Movement from "../models/Movement.js";
import Part from "../models/Part.js";

const MAX_QUANTITY = 100000;
const TYPES = ["received", "sold", "used"];

export async function getMovements(req, res) {
  const { part, type } = req.query;
  const filter = {};
  if (part) filter.part = String(part);
  if (type) filter.type = String(type);
  res.json(await Movement.find(filter).sort("-createdAt -_id").limit(100));
}

export async function createMovement(req, res) {
  const { partId, type, quantity, party, note } = req.body ?? {};
  if (!TYPES.includes(type)) return res.status(400).json({ message: "Choose received, sold or used" });
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return res.status(400).json({ message: `Quantity must be a whole number from 1 to ${MAX_QUANTITY}` });
  }
  if (!mongoose.isValidObjectId(partId)) return res.status(400).json({ message: "Choose a part" });

  const change = type === "received" ? quantity : -quantity;
  const movement = new Movement({ part: partId, type, quantity, party, note, userName: req.user.name });
  await movement.validate(["type", "quantity", "party", "note"]);

  // The stock check and the update are one atomic step in MongoDB, so two people
  // selling the last part at the same moment cannot both succeed.
  const filter = { _id: String(partId) };
  if (change < 0) filter.quantity = { $gte: quantity };
  const part = await Part.findOneAndUpdate(filter, { $inc: { quantity: change } }, { returnDocument: "after" });
  if (!part) {
    const current = await Part.findById(String(partId));
    if (!current) return res.status(404).json({ message: "This part does not exist" });
    return res.status(409).json({ message: `Only ${current.quantity} in stock` });
  }

  movement.set({ partName: part.name, partNumber: part.partNumber, stockAfter: part.quantity });
  try {
    await movement.save();
  } catch (error) {
    // Without its history entry the change must not stay, so put the quantity back.
    await Part.updateOne({ _id: part._id }, { $inc: { quantity: -change } });
    throw error;
  }
  res.status(201).json({ part, movement });
}
