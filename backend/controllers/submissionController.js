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
    };

    if (req.file) {
      submissionData.file = req.file.filename;
    } else {
      submissionData.file = "";
    }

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