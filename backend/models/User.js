
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["admin", "teacher", "student"],
      default: "student",
    },

    profileImage: {
      type: String,
      default: "",
    },

    profileImageMimeType: {
      type: String,
      default: "",
    },

    earnedBadges: [
      {
        badgeId: {
          type: String,
          required: true,
        },
        earnedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Daily Learning Streak
    lastLearningActivityAt: {
      type: Date,
      default: null,
    },

    streakReminder22SentAt: {
      type: Date,
      default: null,
    },

    streakReminder23SentAt: {
      type: Date,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
