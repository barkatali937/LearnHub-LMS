
import Submission from "../models/Submission.js";
import Task from "../models/Task.js";
import mongoose from "mongoose";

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
        message: "Task not found.",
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
      file: req.file ? req.file.filename : "",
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

    return res.status(201).json({
      message: existingSubmission
        ? "Task resubmitted successfully."
        : "Task submitted successfully.",
      submission,
    });
  } catch (error) {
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
      // Students can only see their own submissions
      submissionFilter.student = req.user.id;
    }

    if (req.user.role === "teacher") {
      // Teachers can only see submissions for their own tasks
      const tasks = await Task.find({
        teacher: req.user.id,
      }).select("_id");

      const taskIds = tasks.map((task) => task._id);

      submissionFilter.task = { $in: taskIds };
    }

    // Admin can see all submissions

    const submissions = await Submission.find(submissionFilter)
      .populate("student", "name email")
      .populate("task", "title level deadline")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch submissions.",
      error: error.message,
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

    const submission = await Submission.findById(id).populate("task");

    if (!submission) {
      return res.status(404).json({
        message: "Submission not found.",
      });
    }

    if (
      req.user.role === "teacher" &&
      submission.task.teacher.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You can only review submissions for your own tasks.",
      });
    }

    submission.marks = Number(marks);
    submission.feedback = feedback.trim();
    submission.status = "reviewed";

    await submission.save();

    return res.status(200).json({
      message: "Submission reviewed successfully.",
      submission,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to review submission.",
      error: error.message,
    });
  }
};
