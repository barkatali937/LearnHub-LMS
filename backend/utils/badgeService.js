
import User from "../models/User.js";
import Submission from "../models/Submission.js";
import QuizAttempt from "../models/QuizAttempt.js";
import Notification from "../models/Notification.js";

export const BADGES = [
  {
    badgeId: "first-step",
    name: "First Step",
    description: "Submit your first different task.",
    icon: "🚀",
    target: 1,
    progressType: "tasks",
  },
  {
    badgeId: "consistent-learner",
    name: "Consistent Learner",
    description: "Submit 5 different tasks.",
    icon: "📚",
    target: 5,
    progressType: "tasks",
  },
  {
    badgeId: "task-master",
    name: "Task Master",
    description: "Submit 10 different tasks.",
    icon: "🏆",
    target: 10,
    progressType: "tasks",
  },
  {
    badgeId: "task-legend",
    name: "Task Legend",
    description: "Submit 20 different tasks.",
    icon: "🌟",
    target: 20,
    progressType: "tasks",
  },
  {
    badgeId: "quiz-starter",
    name: "Quiz Starter",
    description: "Complete your first different quiz.",
    icon: "📝",
    target: 1,
    progressType: "quizzes",
  },
  {
    badgeId: "quiz-explorer",
    name: "Quiz Explorer",
    description: "Complete 5 different quizzes.",
    icon: "🧭",
    target: 5,
    progressType: "quizzes",
  },
  {
    badgeId: "quiz-master",
    name: "Quiz Master",
    description: "Complete 10 different quizzes.",
    icon: "🎓",
    target: 10,
    progressType: "quizzes",
  },
  {
    badgeId: "quiz-champion",
    name: "Quiz Champion",
    description: "Complete 20 different quizzes.",
    icon: "👑",
    target: 20,
    progressType: "quizzes",
  },
  {
    badgeId: "quiz-legend",
    name: "Quiz Legend",
    description: "Complete 30 different quizzes.",
    icon: "💎",
    target: 30,
    progressType: "quizzes",
  },
  {
    badgeId: "perfect-score",
    name: "Perfect Score",
    description: "Achieve 100% in a submitted quiz.",
    icon: "⭐",
    target: 1,
    progressType: "perfectScore",
  },
];

const getRecordDate = (record) => {
  const date = record.submittedAt || record.createdAt;
  return date ? new Date(date) : null;
};

// Returns the first completion date for every different task and quiz.
const getFirstCompletionDates = (records, referenceField) => {
  const firstDates = new Map();

  records.forEach((record) => {
    const referenceId = record[referenceField]?.toString();

    if (!referenceId) return;

    const completionDate = getRecordDate(record);

    if (!completionDate || Number.isNaN(completionDate.getTime())) return;

    if (!firstDates.has(referenceId)) {
      firstDates.set(referenceId, completionDate);
    }
  });

  return [...firstDates.values()].sort(
    (first, second) => first.getTime() - second.getTime()
  );
};

export const getStudentBadgeStats = async (studentId) => {
  const [submissions, quizAttempts, perfectAttempt] = await Promise.all([
    Submission.find({ student: studentId })
      .select("task submittedAt createdAt")
      .sort({ submittedAt: 1, createdAt: 1, _id: 1 })
      .lean(),

    QuizAttempt.find({
      student: studentId,
      status: "submitted",
    })
      .select("quiz submittedAt createdAt percentage")
      .sort({ submittedAt: 1, createdAt: 1, _id: 1 })
      .lean(),

    QuizAttempt.findOne({
      student: studentId,
      status: "submitted",
      percentage: 100,
    })
      .select("submittedAt createdAt")
      .sort({ submittedAt: 1, createdAt: 1, _id: 1 })
      .lean(),
  ]);

  const taskCompletionDates = getFirstCompletionDates(
    submissions,
    "task"
  );

  const quizCompletionDates = getFirstCompletionDates(
    quizAttempts,
    "quiz"
  );

  const perfectScoreDate = perfectAttempt
    ? getRecordDate(perfectAttempt)
    : null;

  return {
    taskCount: taskCompletionDates.length,
    quizCount: quizCompletionDates.length,
    perfectScoreCount: perfectScoreDate ? 1 : 0,
    taskCompletionDates,
    quizCompletionDates,
    perfectScoreDate,
  };
};

export const refreshStudentBadges = async (studentId) => {
  try {
    const user = await User.findOne({
      _id: studentId,
      role: "student",
    });

    if (!user) {
      return null;
    }

    const stats = await getStudentBadgeStats(studentId);

    const eligibleBadges = [];

    BADGES.forEach((badge) => {
      let earnedAt = null;

      if (badge.progressType === "tasks") {
        if (stats.taskCount >= badge.target) {
          earnedAt = stats.taskCompletionDates[badge.target - 1];
        }
      } else if (badge.progressType === "quizzes") {
        if (stats.quizCount >= badge.target) {
          earnedAt = stats.quizCompletionDates[badge.target - 1];
        }
      } else if (badge.progressType === "perfectScore") {
        if (stats.perfectScoreDate) {
          earnedAt = stats.perfectScoreDate;
        }
      }

      if (earnedAt) {
        eligibleBadges.push({
          badgeId: badge.badgeId,
          earnedAt,
        });
      }
    });

    const knownBadgeIds = new Set(
      BADGES.map((badge) => badge.badgeId)
    );

    const previousBadges = user.earnedBadges || [];

    // Keep unrelated badge records, if any.
    const unrelatedBadges = previousBadges.filter(
      (item) => !knownBadgeIds.has(item.badgeId)
    );

    const previousBadgeIds = new Set(
      previousBadges.map((item) => item.badgeId)
    );

    // Existing badge dates are corrected using actual completion dates.
    // Badges that no longer meet the updated criteria are locked again.
    user.earnedBadges = [
      ...unrelatedBadges,
      ...eligibleBadges,
    ];

    await user.save();

    // Notify only when a badge is newly unlocked.
    const newlyEarned = eligibleBadges.filter(
      (badge) => !previousBadgeIds.has(badge.badgeId)
    );

    for (const earnedBadge of newlyEarned) {
      const badgeDetails = BADGES.find(
        (item) => item.badgeId === earnedBadge.badgeId
      );

      if (!badgeDetails) continue;

      try {
        await Notification.create({
          recipient: studentId,
          title: "Achievement Unlocked",
          message: `Congratulations! You earned the "${badgeDetails.name}" badge. ${badgeDetails.description}`,
        });
      } catch (notificationError) {
        console.error(
          "Badge notification error:",
          notificationError.message
        );
      }
    }

    return {
      ...stats,
      earnedBadges: eligibleBadges,
    };
  } catch (error) {
    console.error("Refresh student badges error:", error.message);
    throw error;
  }
};
