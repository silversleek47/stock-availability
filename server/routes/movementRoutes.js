import { Router } from "express";
import { createMovement, getMovements } from "../controllers/movementController.js";

const router = Router();
router.get("/", getMovements);
router.post("/", createMovement);
export default router;
