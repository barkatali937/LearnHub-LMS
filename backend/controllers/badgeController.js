
import { BADGES, refreshStudentBadges } from "../utils/badgeService.js";

export const getStudentBadges = async (req, res) => {
  try {
    const badgeData = await refreshStudentBadges(req.user.id);

    if (!badgeData) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    const earnedBadges = badgeData.earnedBadges || [];

    const badges = BADGES.map((badge) => {
      const earnedBadge = earnedBadges.find(
        (item) => item.badgeId === badge.badgeId
      );

      let currentProgress = 0;

      if (badge.progressType === "tasks") {
        currentProgress = badgeData.taskCount;
      } else if (badge.progressType === "quizzes") {
        currentProgress = badgeData.quizCount;
      } else if (badge.progressType === "perfectScore") {
        currentProgress = badgeData.perfectScoreCount;
      }

      currentProgress = Math.min(currentProgress, badge.target);

      const earned = Boolean(earnedBadge);

      return {
        ...badge,
        earned,
        earnedAt: earnedBadge?.earnedAt || null,
        currentProgress,
        progressPercent: Math.round(
          (currentProgress / badge.target) * 100
        ),
      };
    });

    return res.status(200).json({
      totalBadges: badges.length,
      earnedCount: badges.filter((badge) => badge.earned).length,
      lockedCount: badges.filter((badge) => !badge.earned).length,
      badges,
    });
  } catch (error) {
    console.error("Get student badges error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch achievements.",
    });
  }
};
