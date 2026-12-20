
import express from "express";

import {
  createSubmission,
  getSubmissions,
  reviewSubmission,
  clearSubmissionHistory,
} from "../controllers/submissionController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Student: Submit or Resubmit Task
router.post(
  "/",
  protect,
  authorizeRoles("student"),
  upload.single("file"),
  createSubmission
);

// Student: Clear personal submission history view.
// Original database records remain intact.
router.delete(
  "/history",
  protect,
  authorizeRoles("student"),
  clearSubmissionHistory
);

// Student/Teacher/Admin: Get permitted submissions
router.get(
  "/",
  protect,
  authorizeRoles("student", "teacher", "admin"),
  getSubmissions
);

// Teacher/Admin: Review Submission
router.put(
  "/:id/review",
  protect,
  authorizeRoles("teacher", "admin"),
  reviewSubmission
);

export default router;
