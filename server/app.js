import cookieParser from "cookie-parser";
import express from "express";
import { protect } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import authRoutes from "./routes/authRoutes.js";
import movementRoutes from "./routes/movementRoutes.js";
import partRoutes from "./routes/partRoutes.js";

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/parts", protect, partRoutes);
app.use("/api/movements", protect, movementRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
