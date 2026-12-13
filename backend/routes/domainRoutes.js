
import express from "express";
import {
  createDomain,
  getAllDomains,
  updateDomain,
  deleteDomain,
} from "../controllers/domainController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all domains - logged-in users
router.get("/", protect, getAllDomains);

// Create domain - Admin and Teacher
router.post(
  "/",
  protect,
  authorizeRoles("admin", "teacher"),
  createDomain
);

// Update domain - Admin and Teacher
router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  updateDomain
);

// Delete domain - Admin only
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteDomain
);

export default router;
