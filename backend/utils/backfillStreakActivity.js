
import User from "../models/User.js";
import Submission from "../models/Submission.js";
import QuizAttempt from "../models/QuizAttempt.js";

export const backfillStreakActivity = async () => {
  try {
    const [taskActivities, quizActivities] = await Promise.all([
      Submission.aggregate([
        {
          $group: {
            _id: "$student",
            lastActivity: { $max: "$submittedAt" },
          },
        },
      ]),

      QuizAttempt.aggregate([
        {
          $match: {
            status: "submitted",
            submittedAt: { $ne: null },
          },
        },
        {
          $group: {
            _id: "$student",
            lastActivity: { $max: "$submittedAt" },
          },
        },
      ]),
    ]);

    const latestActivityMap = new Map();

    for (const record of [...taskActivities, ...quizActivities]) {
      if (!record._id || !record.lastActivity) continue;

      const studentId = record._id.toString();
      const existingDate = latestActivityMap.get(studentId);

      if (!existingDate || record.lastActivity > existingDate) {
        latestActivityMap.set(studentId, record.lastActivity);
      }
    }

    let updatedCount = 0;

    for (const [studentId, lastActivity] of latestActivityMap) {
      const result = await User.updateOne(
        {
          _id: studentId,
          role: "student",
          lastLearningActivityAt: null,
        },
        {
          $set: {
            lastLearningActivityAt: lastActivity,
          },
      });

      updatedCount += result.modifiedCount;
    }

    console.log(
      `Streak activity backfill completed. Updated students: ${updatedCount}`
    );
  } catch (error) {
    console.error("Streak activity backfill error:", error.message);
  }
};
