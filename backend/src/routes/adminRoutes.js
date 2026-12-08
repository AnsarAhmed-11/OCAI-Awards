import express from "express";

import {
  getDashboard,
  getAllNominations,
  getNominationByIdAdmin,
  updateNominationStatus,
  getUsers,
  getUserById,
} from "../controllers/adminController.js";
import { getAllAwards, getAwardByIdAdmin } from "../controllers/awardController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect, adminOnly);

router.get("/dashboard", getDashboard);
router.get("/nominations", getAllNominations);
router.get("/nominations/:id", getNominationByIdAdmin);
router.patch(
  "/nominations/:id/status",
  updateNominationStatus
);
router.get("/awards", getAllAwards);
router.get("/awards/:id", getAwardByIdAdmin);
router.get("/users", getUsers);
router.get("/users/:id", getUserById);

export default router;
