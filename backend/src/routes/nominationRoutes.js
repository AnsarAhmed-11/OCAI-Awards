import express from "express";

import {
  createNomination,
  getMyNominations,
  getNominationById,
} from "../controllers/nominationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createNomination);
router.get("/me", protect, getMyNominations);
router.get("/:id", protect, getNominationById);

export default router;
