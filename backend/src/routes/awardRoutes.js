import express,{Router} from "express";
import {
  getAwards,
  getAwardById,
  createAward,
  updateAward,
  deleteAward,
} from "../controllers/awardController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router =   Router();

// Public routes
router.get("/", getAwards);
router.get("/:id", getAwardById);

// Admin-only routes
router.post("/", protect, adminOnly, createAward);
router.patch("/:id", protect, adminOnly, updateAward);
router.delete("/:id", protect, adminOnly, deleteAward);

export default router;
