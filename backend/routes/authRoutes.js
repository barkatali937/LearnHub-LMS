
import express from "express";
import {
  registerUser,
  loginUser,
  createTeacher,
  getAllUsers,
  deleteUser,
  updateUserStatus,
} from "../controllers/authController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.post(
  "/create-teacher",
  protect,
  authorizeRoles("admin"),
  createTeacher
);

router.get(
  "/users",
  protect,
  authorizeRoles("admin"),
  getAllUsers
);

// Activate / Deactivate User
router.put(
  "/users/:id/status",
  protect,
  authorizeRoles("admin"),
  updateUserStatus
);

// Delete User
router.delete(
  "/users/:id",
  protect,
  authorizeRoles("admin"),
  deleteUser
);

export default router;
