import { Router } from "express";
import { createPart, deletePart, getPart, getParts, getSummary, updatePart } from "../controllers/partController.js";
import { managerOnly } from "../middleware/auth.js";

const router = Router();
router.get("/", getParts);
router.get("/summary", getSummary);
router.get("/:id", getPart);
router.post("/", managerOnly, createPart);
router.put("/:id", managerOnly, updatePart);
router.delete("/:id", managerOnly, deletePart);
export default router;
