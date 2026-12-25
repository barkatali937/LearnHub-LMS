
import Submission from "../models/Submission.js";
import Task from "../models/Task.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import mongoose from "mongoose";
import QuizAttempt from "../models/QuizAttempt.js";
import { refreshStudentBadges } from "../utils/badgeService.js";

// Submit or Resubmit Task
export const createSubmission = async (req, res) => {
  try {
    const { taskId, answer } = req.body;
    const studentId = req.user.id;

    if (!taskId || !mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({
        message: "Valid task ID is required.",
      });
    }

    if (!answer?.trim() && !req.file) {
      return res.status(400).json({
        message: "Please provide an answer or upload a file.",
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "This task is no longer available for submission.",
      });
    }

    const existingSubmission = await Submission.findOne({
      task: taskId,
      student: studentId,
    });

    const submissionData = {
      answer: answer?.trim() || "",
      status: "pending",
      marks: null,
      feedback: "",
      file: req.file
        ? req.file.filename
        : existingSubmission?.file || "",
      submittedAt: new Date(),
      hiddenFromStudent: false,
      historyHiddenAt: null,
    };

    let submission;

    if (existingSubmission) {
      Object.assign(existingSubmission, submissionData);
      submission = await existingSubmission.save();
    } else {
      submission = await Submission.create({
        task: taskId,
        student: studentId,
        ...submissionData,
      });
    }

    // Update Daily Learning Streak Activity
    try {
      await User.findByIdAndUpdate(studentId, {
        $set: {
          lastLearningActivityAt: new Date(),
          streakReminder22SentAt: null,
          streakReminder23SentAt: null,
        },
      });
    } catch (streakError) {
      console.error(
        "Learning streak activity update error:",
        streakError.message
      );
    }

    // Automatically award eligible task badges.
    try {
      await refreshStudentBadges(studentId);
    } catch (badgeError) {
      console.error(
        "Task badge awarding error:",
        badgeError.message
      );
    }

    const isResubmission = Boolean(existingSubmission);

    const notificationTitle = isResubmission
      ? "Task Resubmitted"
      : "New Task Submission";

    const notificationMessage = `${req.user.name || "A student"} ${
      isResubmission ? "resubmitted" : "submitted"
    } the task "${task.title}".`;

    // Notify task teacher.
    try {
      await Notification.create({
        recipient: task.teacher,
        title: notificationTitle,
        message: notificationMessage,
      });
    } catch (notificationError) {
      console.error(
        "Teacher submission notification error:",
        notificationError.message
      );
    }

    // Notify active admins.
    try {
      const admins = await User.find({
        role: "admin",
        isActive: { $ne: false },
      }).select("_id");

      if (admins.length > 0) {
        await Notification.insertMany(
          admins.map((admin) => ({
            recipient: admin._id,
            title: notificationTitle,
            message: notificationMessage,
          }))
        );
      }
    } catch (notificationError) {
      console.error(
        "Admin submission notification error:",
        notificationError.message
      );
    }

    return res.status(201).json({
      message: isResubmission
        ? "Task resubmitted successfully."
        : "Task submitted successfully.",
      submission,
    });
  } catch (error) {
    console.error("Create submission error:", error.message);

    return res.status(500).json({
      message: "Failed to submit task.",
      error: error.message,
    });
  }
};

// Get Submissions for Student, Teacher or Admin
export const getSubmissions = async (req, res) => {
  try {
    let submissionFilter = {};

    if (req.user.role === "student") {
      submissionFilter = {
        student: req.user.id,
      };
    }

    if (req.user.role === "teacher") {
      const tasks = await Task.find({
        teacher: req.user.id,
      }).select("_id");

      const taskIds = tasks.map((task) => task._id);

      submissionFilter = {
        $or: [
          { task: { $in: taskIds } },
          { "taskSnapshot.teacher": req.user.id },
        ],
      };
    }

    // Admin receives all submissions, including hidden records.
    const submissions = await Submission.find(submissionFilter)
      .populate("student", "name email")
      .populate({
        path: "task",
        select: "title description level deadline domain teacher",
        populate: [
          { path: "teacher", select: "name email" },
          { path: "domain", select: "name" },
        ],
      })
      .populate("taskSnapshot.teacher", "name email")
      .sort({ submittedAt: -1, createdAt: -1 });

    return res.status(200).json({
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    console.error("Get submissions error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch submissions.",
      error: error.message,
    });
  }
};

// Clear Student's Submission History and Quiz Attempt History
// This only hides records from the student's view.
// It does NOT delete submissions, quiz attempts, marks, feedback,
// answer reviews or uploaded files.
export const clearSubmissionHistory = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can clear their history.",
      });
    }

    const hiddenAt = new Date();

    // Hide Submission History.
    const submissionResult = await Submission.updateMany(
      {
        student: req.user.id,
        hiddenFromStudent: { $ne: true },
      },
      {
        $set: {
          hiddenFromStudent: true,
          historyHiddenAt: hiddenAt,
        },
      }
    );

    // Hide Quiz Attempt History.
    const quizAttemptResult = await QuizAttempt.updateMany(
      {
        student: req.user.id,
        status: "submitted",
        hiddenFromStudent: { $ne: true },
      },
      {
        $set: {
          hiddenFromStudent: true,
          historyHiddenAt: hiddenAt,
        },
      }
    );

    return res.status(200).json({
      message:
        "Submission History and Quiz Attempt History cleared from your view.",
      hiddenSubmissions: submissionResult.modifiedCount,
      hiddenQuizAttempts: quizAttemptResult.modifiedCount,
    });
  } catch (error) {
    console.error("Clear student history error:", error.message);

    return res.status(500).json({
      message: "Failed to clear history.",
    });
  }
};

// Review Student Submission
export const reviewSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { marks, feedback } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Valid submission ID is required.",
      });
    }

    if (
      marks === undefined ||
      marks === null ||
      marks === "" ||
      !Number.isFinite(Number(marks)) ||
      Number(marks) < 0 ||
      Number(marks) > 100
    ) {
      return res.status(400).json({
        message: "Marks must be a number between 0 and 100.",
      });
    }

    if (typeof feedback !== "string" || !feedback.trim()) {
      return res.status(400).json({
        message: "Feedback is required.",
      });
    }

    const submission = await Submission.findById(id)
      .populate({
        path: "task",
        select: "title teacher",
        populate: {
          path: "teacher",
          select: "name email",
        },
      })
      .populate("taskSnapshot.teacher", "name email");

    if (!submission) {
      return res.status(404).json({
        message: "Submission not found.",
      });
    }

    const taskTeacherId =
      submission.task?.teacher?._id?.toString() ||
      submission.task?.teacher?.toString() ||
      submission.taskSnapshot?.teacher?._id?.toString() ||
      submission.taskSnapshot?.teacher?.toString();

    if (
      req.user.role === "teacher" &&
      taskTeacherId !== req.user.id
    ) {
      return res.status(403).json({
        message:
          "You can only review submissions for your own tasks.",
      });
    }

    const taskTitle =
      submission.task?.title ||
      submission.taskSnapshot?.title ||
      "Deleted Task";

    submission.marks = Number(marks);
    submission.feedback = feedback.trim();
    submission.status = "reviewed";

    await submission.save();

    // Create or update the review notification.
    try {
      await Notification.findOneAndUpdate(
        {
          recipient: submission.student,
          relatedSubmission: submission._id,
          title: "Submission Reviewed",
        },
        {
          $set: {
            message: `Your submission for "${taskTitle}" has been reviewed. Marks: ${submission.marks}/100.`,
            isRead: false,
          },
          $setOnInsert: {
            recipient: submission.student,
            relatedSubmission: submission._id,
            title: "Submission Reviewed",
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );
    } catch (notificationError) {
      console.error(
        "Student review notification error:",
        notificationError.message
      );
    }

    return res.status(200).json({
      message: "Submission reviewed successfully.",
      submission,
    });
  } catch (error) {
    console.error("Review submission error:", error.message);

    return res.status(500).json({
      message: "Failed to submit review.",
      error: error.message,
    });
  }
};
