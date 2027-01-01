import jwt from "jsonwebtoken";
import { findUser } from "../middleware/auth.js";
import User from "../models/User.js";

const cookieOptions = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" };
const publicUser = ({ _id, name, email, role }) => ({ _id, name, email, role });

function logIn(res, user) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("token", token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ user: publicUser(user) });
}

export async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  // bcrypt only reads the first 72 bytes of a password.
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: "Use a password of 8 to 72 characters" });
  }
  // The first account runs the showroom, everyone after that joins as staff.
  const role = (await User.exists({})) ? "staff" : "manager";
  logIn(res.status(201), await User.create({ name, email, password, role }));
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  // Only text is accepted, so a query object such as { "$ne": "" } never reaches MongoDB.
  const isText = typeof email === "string" && typeof password === "string";
  const user = isText && (await User.findOne({ email: email.trim().toLowerCase() }).select("+password"));
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).json({ message: "Wrong email or password" });
  }
  logIn(res, user);
}

export function logout(req, res) {
  res.clearCookie("token", cookieOptions).json({ message: "Logged out" });
}

export async function me(req, res) {
  const user = await findUser(req);
  res.json({ user: user && publicUser(user) });
}
