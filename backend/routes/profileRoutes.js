
import express from "express";

import {
  getProfile,
  updateProfile,
  changePassword,
  uploadProfileImage,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";
import profileUpload from "../middleware/profileUploadMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getProfile);

router.put("/", updateProfile);

router.put("/change-password", changePassword);

router.put(
  "/upload-image",
  profileUpload.single("profileImage"),
  uploadProfileImage
);

export default router;
