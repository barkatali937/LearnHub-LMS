
import User from "../models/User.js";
import Notification from "../models/Notification.js";

const HOUR = 60 * 60 * 1000;

const sendReminder = async (user, reminderType, sentAt) => {
  const field =
    reminderType === 22
      ? "streakReminder22SentAt"
      : "streakReminder23SentAt";

  // Claim this reminder only once for the current activity.
  const claimedUser = await User.findOneAndUpdate(
    {
      _id: user._id,
      lastLearningActivityAt: user.lastLearningActivityAt,
      [field]: null,
    },
    {
      $set: { [field]: sentAt },
    },
    { new: true }
  );

  if (!claimedUser) return;

  try {
    await Notification.create({
      recipient: user._id,
      title:
        reminderType === 22
          ? "Your Learning Streak Is at Risk! 🔥"
          : "Final Reminder: Keep Your Streak Alive! 🔥",
      message:
        reminderType === 22
          ? "It has been 22 hours since your last learning activity. Complete a task or quiz to keep your learning streak going!"
          : "It has been 23 hours since your last learning activity. Complete a task or quiz soon to protect your learning streak!",
    });
  } catch (error) {
    // Allow retry if notification creation fails.
    await User.updateOne(
      {
        _id: user._id,
        lastLearningActivityAt: user.lastLearningActivityAt,
        [field]: sentAt,
      },
      {
        $set: { [field]: null },
      }
    );

    throw error;
  }
};

export const checkStreakReminders = async () => {
  try {
    const now = new Date();
    const twentyTwoHoursAgo = new Date(now.getTime() - 22 * HOUR);
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * HOUR);

    const students = await User.find({
      role: "student",
      lastLearningActivityAt: {
        $gte: twentyFourHoursAgo,
        $lte: twentyTwoHoursAgo,
      },
    }).select(
      "_id lastLearningActivityAt streakReminder22SentAt streakReminder23SentAt"
    );

    for (const student of students) {
      const elapsed =
        now.getTime() - new Date(student.lastLearningActivityAt).getTime();

      try {
        if (
          elapsed >= 22 * HOUR &&
          !student.streakReminder22SentAt
        ) {
          await sendReminder(student, 22, now);
        }

        if (
          elapsed >= 23 * HOUR &&
          !student.streakReminder23SentAt
        ) {
          await sendReminder(student, 23, now);
        }
      } catch (error) {
        console.error(
          `Streak reminder error for ${student._id}:`,
          error.message
        );
      }
    }
  } catch (error) {
    console.error("Streak reminder checker error:", error.message);
  }
};
