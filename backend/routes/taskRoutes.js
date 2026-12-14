
import express from "express";

import {
  createTask,
  getAllTasks,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all tasks - logged-in users
router.get("/", protect, getAllTasks);

// Create task - Admin and Teacher
router.post(
  "/",
  protect,
  authorizeRoles("admin", "teacher"),
  createTask
);

// Update task - Admin and Teacher
router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  updateTask
);

// Delete task - Admin and Teacher
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin", "teacher"),
  deleteTask
);

export default router;
