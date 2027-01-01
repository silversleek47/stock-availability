import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function findUser(req) {
  let id;
  try {
    id = jwt.verify(req.cookies.token, process.env.JWT_SECRET).id;
  } catch {
    return null; // missing, wrong or expired token
  }
  return User.findById(id);
}

export async function protect(req, res, next) {
  req.user = await findUser(req);
  if (!req.user) return res.status(401).json({ message: "Please log in" });
  next();
}

export function managerOnly(req, res, next) {
  if (req.user.role !== "manager") return res.status(403).json({ message: "Only a manager can do this" });
  next();
}
