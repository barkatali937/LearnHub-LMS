
import mongoose from "mongoose";

const taskSnapshotSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "Deleted Task",
    },
    description: {
      type: String,
      default: "",
    },
    domain: {
      type: String,
      default: "General",
    },
    level: {
      type: String,
      default: "beginner",
    },
    deadline: {
      type: Date,
      default: null,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    deletedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    taskSnapshot: {
      type: taskSnapshotSchema,
      default: undefined,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    answer: {
      type: String,
      trim: true,
    },
    file: {
      type: String,
    },
    marks: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    feedback: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "reviewed"],
      default: "pending",
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },

    // Student can hide history without deleting the submission.
    hiddenFromStudent: {
      type: Boolean,
      default: false,
    },
    historyHiddenAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Submission = mongoose.model("Submission", submissionSchema);

export default Submission;
