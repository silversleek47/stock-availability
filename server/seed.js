// Adds a demo login and example parts to an empty database.
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Movement from "./models/Movement.js";
import Part from "./models/Part.js";
import User from "./models/User.js";

const PARTS = [
  { partNumber: "FL-101", name: "Oil filter", category: "Filters", location: "Back store, shelf 1", reorderLevel: 4, stock: 10 },
  { partNumber: "FL-102", name: "Air filter", category: "Filters", location: "Back store, shelf 1", reorderLevel: 5, stock: 3 },
  { partNumber: "BK-201", name: "Brake pad set", category: "Brakes", location: "Showroom floor", reorderLevel: 4, stock: 12 },
  { partNumber: "BK-202", name: "Brake cable", category: "Brakes", location: "Showroom floor", reorderLevel: 6, stock: 0 },
  { partNumber: "EL-301", name: "Headlight bulb", category: "Electrical", location: "Back store, shelf 2", reorderLevel: 10, stock: 40 },
  { partNumber: "EL-302", name: "Fuse 15A", category: "Electrical", location: "Back store, shelf 2", reorderLevel: 20, stock: 18 },
];

try {
  await connectDB();
  if ((await User.exists({})) || (await Part.exists({}))) {
    console.log("The database already has data, so nothing was added.");
  } else {
    const manager = await User.create({ name: "Demo Manager", email: "manager@demo.com", password: "password123", role: "manager" });
    for (const { stock, ...fields } of PARTS) {
      const part = await Part.create({ ...fields, quantity: stock });
      if (stock > 0) {
        await Movement.create({
          part: part._id, partName: part.name, partNumber: part.partNumber, type: "received",
          quantity: stock, stockAfter: stock, party: "Opening stock", userName: manager.name,
        });
      }
    }
    console.log("Added 6 parts. Log in with manager@demo.com and password123");
  }
} catch (error) {
  console.error(`Could not add the demo data: ${error.message}`);
  process.exitCode = 1;
}
await mongoose.disconnect();
