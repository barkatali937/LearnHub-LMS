
import mongoose from "mongoose";
import Task from "../models/Task.js";
import Domain from "../models/Domain.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import Submission from "../models/Submission.js";

// Create Task
export const createTask = async (req, res) => {
  try {
    const { title, description, domain, level, deadline } = req.body;

    if (!title || !description || !domain || !level || !deadline) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const validLevels = ["beginner", "intermediate", "advanced"];

    if (!validLevels.includes(level)) {
      return res.status(400).json({
        message: "Invalid task level.",
      });
    }

    if (!mongoose.isValidObjectId(domain)) {
      return res.status(400).json({
        message: "Invalid domain ID.",
      });
    }

    const existingDomain = await Domain.findById(domain);

    if (!existingDomain) {
      return res.status(404).json({
        message: "Domain not found.",
      });
    }

    const taskDeadline = new Date(deadline);

    if (Number.isNaN(taskDeadline.getTime()) || taskDeadline <= new Date()) {
      return res.status(400).json({
        message: "Deadline must be a valid future date.",
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description.trim(),
      domain,
      level,
      teacher: req.user.id,
      deadline: taskDeadline,
    });

    // Notify active students and admins
    try {
      const recipients = await User.find({
        role: { $in: ["student", "admin"] },
        isActive: { $ne: false },
      }).select("_id role");

      if (recipients.length > 0) {
        const notifications = recipients.map((recipient) => ({
          recipient: recipient._id,
          title:
            recipient.role === "admin"
              ? "New Task Created"
              : "New Task Available",
          message:
            recipient.role === "admin"
              ? `Teacher created a new task "${task.title}".`
              : `A new task "${task.title}" has been created. Check your dashboard for details.`,
        }));

        await Notification.insertMany(notifications);
      }
    } catch (notificationError) {
      console.error("Task notification error:", notificationError.message);
    }

    return res.status(201).json({
      message: "Task created successfully.",
      task,
    });
  } catch (error) {
    console.error("Create task error:", error.message);

    return res.status(500).json({
      message: "Server error while creating task.",
    });
  }
};

// Get All Tasks
export const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate("domain", "name")
      .populate("teacher", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Get tasks error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching tasks.",
    });
  }
};

// Update Task
export const updateTask = async (req, res) => {
  try {
    const { title, description, domain, level, deadline } = req.body;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid task ID.",
      });
    }

    if (!title || !description || !domain || !level || !deadline) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const validLevels = ["beginner", "intermediate", "advanced"];

    if (!validLevels.includes(level)) {
      return res.status(400).json({
        message: "Invalid task level.",
      });
    }

    if (!mongoose.isValidObjectId(domain)) {
      return res.status(400).json({
        message: "Invalid domain ID.",
      });
    }

    const existingDomain = await Domain.findById(domain);

    if (!existingDomain) {
      return res.status(404).json({
        message: "Domain not found.",
      });
    }

    const taskDeadline = new Date(deadline);

    if (Number.isNaN(taskDeadline.getTime()) || taskDeadline <= new Date()) {
      return res.status(400).json({
        message: "Deadline must be a valid future date.",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    if (
      req.user.role !== "admin" &&
      task.teacher.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You can only update your own tasks.",
      });
    }

    task.title = title.trim();
    task.description = description.trim();
    task.domain = domain;
    task.level = level;
    task.deadline = taskDeadline;

    await task.save();

    return res.status(200).json({
      message: "Task updated successfully.",
      task,
    });
  } catch (error) {
    console.error("Update task error:", error.message);

    return res.status(500).json({
      message: "Server error while updating task.",
    });
  }
};

// Delete Task
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid task ID.",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found.",
      });
    }

    if (
      req.user.role !== "admin" &&
      task.teacher.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You can only delete your own tasks.",
      });
    }

    // Get domain name before deleting the task.
    const domain = await Domain.findById(task.domain).select("name");

    // Preserve task details in all existing submissions.
    await Submission.updateMany(
      { task: task._id },
      {
        $set: {
          taskSnapshot: {
            title: task.title,
            description: task.description,
            domain: domain?.name || "General",
            level: task.level,
            deadline: task.deadline,
            teacher: task.teacher,
            deletedAt: new Date(),
          },
        },
      }
    );

    // Delete only the task. Submissions and uploaded files remain.
    await Task.findByIdAndDelete(id);

    // Notify active admins when a teacher deletes a task.
    if (req.user.role === "teacher") {
      try {
        const admins = await User.find({
          role: "admin",
          isActive: { $ne: false },
        }).select("_id");

        if (admins.length > 0) {
          await Notification.insertMany(
            admins.map((admin) => ({
              recipient: admin._id,
              title: "Task Deleted",
              message: `Teacher deleted the task "${task.title}".`,
            }))
          );
        }
      } catch (notificationError) {
        console.error(
          "Admin task deletion notification error:",
          notificationError.message
        );
      }
    }

    return res.status(200).json({
      message: "Task deleted successfully. Submission history has been preserved.",
    });
  } catch (error) {
    console.error("Delete task error:", error.message);

    return res.status(500).json({
      message: "Server error while deleting task.",
    });
  }
};
