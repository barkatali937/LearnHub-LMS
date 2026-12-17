
import express from "express";
import {
  registerUser,
  loginUser,
  createTeacher,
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

export default router;
