import express from "express";
import { createSubmission } from "../controllers/submissionController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Student Task Submission
router.post(
  "/",
  protect,
  authorizeRoles("student"),
  upload.single("file"),
  createSubmission
);

export default router;