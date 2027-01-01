import mongoose from "mongoose";
import Movement from "../models/Movement.js";
import Part from "../models/Part.js";
import User from "../models/User.js";

export async function connectDB(options = {}) {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error("MONGO_URI or JWT_SECRET is missing. Copy server/.env.example to server/.env first.");
  }
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000, ...options });
  // Wait for the unique indexes, so duplicate emails and part numbers are refused from the start.
  await Promise.all([User.init(), Part.init(), Movement.init()]);
}
