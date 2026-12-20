
import mongoose from "mongoose";
import Task from "../models/Task.js";
import Domain from "../models/Domain.js";

// Create Domain
export const createDomain = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: "Please provide domain name and description.",
      });
    }

    const domain = await Domain.create({
      name: name.trim(),
      description: description.trim(),
      createdBy: req.user.id,
    });

    return res.status(201).json({
      message: "Domain created successfully.",
      domain,
    });
  } catch (error) {
    console.error("Create domain error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This domain already exists.",
      });
    }

    return res.status(500).json({
      message: "Server error while creating domain.",
    });
  }
};

// Get All Domains
export const getAllDomains = async (req, res) => {
  try {
    const domains = await Domain.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: domains.length,
      domains,
    });
  } catch (error) {
    console.error("Get domains error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching domains.",
    });
  }
};

// Update Domain
export const updateDomain = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid domain ID.",
      });
    }

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: "Please provide domain name and description.",
      });
    }

    const domain = await Domain.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        description: description.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!domain) {
      return res.status(404).json({
        message: "Domain not found.",
      });
    }

    return res.status(200).json({
      message: "Domain updated successfully.",
      domain,
    });
  } catch (error) {
    console.error("Update domain error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This domain name already exists.",
      });
    }

    return res.status(500).json({
      message: "Server error while updating domain.",
    });
  }
};

// Delete Domain
export const deleteDomain = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid domain ID.",
      });
    }

    const domain = await Domain.findById(req.params.id);

    if (!domain) {
      return res.status(404).json({
        message: "Domain not found.",
      });
    }

    // Do not delete domains linked to existing tasks.
    const existingTasks = await Task.exists({
      domain: domain._id,
    });

    if (existingTasks) {
      return res.status(400).json({
        message:
          "Cannot delete this domain because tasks are linked to it. Please manage those tasks first.",
      });
    }

    await Domain.findByIdAndDelete(domain._id);

    return res.status(200).json({
      message: "Domain deleted successfully.",
    });
  } catch (error) {
    console.error("Delete domain error:", error.message);

    return res.status(500).json({
      message: "Server error while deleting domain.",
    });
  }
};
