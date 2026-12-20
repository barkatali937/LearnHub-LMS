
import express from "express";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getNotifications);

router.put("/read-all", protect, markAllNotificationsAsRead);

router.delete("/clear-all", protect, deleteAllNotifications);

router.put("/:id/read", protect, markNotificationAsRead);

router.delete("/:id", protect, deleteNotification);

export default router;
