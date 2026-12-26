
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { protect } from "./middleware/authMiddleware.js";
import domainRoutes from "./routes/domainRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import submissionRoutes from "./routes/submissionRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import badgeRoutes from "./routes/badgeRoutes.js";
import { checkStreakReminders } from "./utils/streakReminderService.js";
import { backfillStreakActivity } from "./utils/backfillStreakActivity.js";

dotenv.config();

const app = express();

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const uploadDirectory = path.resolve(currentDir, "uploads");

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  })
);
app.use(express.json());

// Serve uploaded files from backend/uploads
app.use("/uploads", express.static(uploadDirectory));

app.use("/api/auth", authRoutes);
app.use("/api/domains", domainRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/badges", badgeRoutes);

app.get("/", (req, res) => {
  res.json({ message: "LearnHub LMS Backend is running!" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", service: "LearnHub API" });
});

app.get("/api/protected", protect, (req, res) => {
  res.json({
    message: "Protected route accessed successfully.",
    user: req.user,
  });
});

const PORT = process.env.PORT || 5000;


const startServer = async () => {
  try {
    if (process.env.MONGODB_URI) {
      await connectDB();

      // Populate last learning activity for existing students
      await backfillStreakActivity();

      // Start automatic learning streak reminder checker
      checkStreakReminders();

      setInterval(() => {
        checkStreakReminders();
      }, 5 * 60 * 1000);
    } else {
      console.warn(
        "MONGODB_URI is not set. Starting without database connection."
      );
    }
    

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};


startServer();
