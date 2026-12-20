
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

// All logged-in users can view domains.
router.get("/", protect, getAllDomains);

// Admin only: Create domain.
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createDomain
);

// Admin only: Update domain.
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateDomain
);

// Admin only: Delete domain.
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteDomain
);

export default router;
