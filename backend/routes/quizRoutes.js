
import express from "express";

import {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  getQuizAttempts,
  getStudentQuizProgress,
  startQuiz,
} from "../controllers/quizController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all quizzes - logged-in users
router.get("/", protect, getAllQuizzes);

// Get single quiz
router.get("/:id", protect, getQuizById);

// Create quiz - Admin and Teacher
router.post(
  "/",
  protect,
  authorizeRoles("admin", "teacher"),
  createQuiz
);

// Update quiz - Admin and Teacher
router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  updateQuiz
);

// Delete quiz - Admin and Teacher
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  deleteQuiz
);

// Submit quiz - Students only
router.post(
  "/:id/submit",
  protect,
  authorizeRoles("student"),
  submitQuiz
);

router.post(
  "/:id/start",
  protect,
  authorizeRoles("student"),
  startQuiz
);

// Get all quiz attempts/results
router.get(
  "/attempts/all",
  protect,
  authorizeRoles("admin", "teacher", "student"),
  getQuizAttempts
);

// Get student quiz progress (includes cleared history)
router.get(
  "/attempts/progress",
  protect,
  authorizeRoles("student"),
  getStudentQuizProgress
);

// Get attempts for a specific quiz
router.get(
  "/:id/attempts",
  protect,
  authorizeRoles("admin", "teacher", "student"),
  getQuizAttempts
);

export default router;
