
import mongoose from "mongoose";
import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";
import Domain from "../models/Domain.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { refreshStudentBadges } from "../utils/badgeService.js";

// Validate quiz data
const validateQuizData = async (data) => {
  const {
    title,
    description,
    domain,
    difficulty,
    questions,
    timeLimit,
  } = data;

  if (
    !title?.trim() ||
    !domain ||
    !difficulty ||
    !Array.isArray(questions) ||
    questions.length === 0 ||
    timeLimit === undefined ||
    timeLimit === null ||
    timeLimit === ""
  ) {
    return { error: "Please fill all required quiz fields." };
  }

  if (!["beginner", "intermediate", "advanced"].includes(difficulty)) {
    return { error: "Invalid quiz difficulty." };
  }

  if (!mongoose.isValidObjectId(domain)) {
    return { error: "Invalid domain ID." };
  }

  const existingDomain = await Domain.findById(domain);

  if (!existingDomain) {
    return { error: "Domain not found.", status: 404 };
  }

  const limit = Number(timeLimit);

  if (!Number.isInteger(limit) || limit < 1) {
    return { error: "Time limit must be at least 1 minute." };
  }

  const preparedQuestions = [];

  for (const question of questions) {
    if (
      typeof question.questionText !== "string" ||
      !question.questionText.trim() ||
      !Array.isArray(question.options) ||
      question.options.length !== 4 ||
      !question.options.every(
        (option) =>
          typeof option === "string" && option.trim().length > 0
      )
    ) {
      return {
        error: "Each question must have text and exactly 4 non-empty options.",
      };
    }

    const correctAnswer = Number(question.correctAnswer);
    const marks = Number(question.marks ?? 1);

    if (
      !Number.isInteger(correctAnswer) ||
      correctAnswer < 0 ||
      correctAnswer > 3
    ) {
      return { error: "Invalid correct answer option." };
    }

    if (!Number.isFinite(marks) || marks < 1) {
      return { error: "Each question must have at least 1 mark." };
    }

    preparedQuestions.push({
      questionText: question.questionText.trim(),
      options: question.options.map((option) => option.trim()),
      correctAnswer,
      marks,
    });
  }

  return {
    data: {
      title: title.trim(),
      description: description?.trim() || "",
      domain,
      difficulty,
      questions: preparedQuestions,
      timeLimit: limit,
      allowRetakes: data.allowRetakes === true,
    },
  };
};

// Hide correct answers before submission
const hideCorrectAnswers = (quiz) => {
  const quizObject = quiz.toObject ? quiz.toObject() : quiz;

  quizObject.questions = quizObject.questions.map((question) => {
    const { correctAnswer, ...safeQuestion } = question;
    return safeQuestion;
  });

  return quizObject;
};

// Calculate marks and finalize an attempt
const finalizeQuizAttempt = async (
  quiz,
  attempt,
  submittedAnswers,
  submittedAt,
  expired = false
) => {
  let obtainedMarks = 0;
  let totalMarks = 0;

  const answerReview = quiz.questions.map((question, index) => {
    const selectedOption = submittedAnswers.has(index)
      ? submittedAnswers.get(index)
      : -1;

    const isCorrect = selectedOption === question.correctAnswer;

    totalMarks += question.marks;

    if (isCorrect) {
      obtainedMarks += question.marks;
    }

    return {
      questionIndex: index,
      questionText: question.questionText,
      options: question.options,
      selectedOption,
      correctAnswer: question.correctAnswer,
      isCorrect,
      marks: question.marks,
      obtainedMarks: isCorrect ? question.marks : 0,
    };
  });

  const percentage =
    totalMarks > 0
      ? Number(((obtainedMarks / totalMarks) * 100).toFixed(2))
      : 0;

  attempt.answers = answerReview.map((answer) => ({
    questionIndex: answer.questionIndex,
    selectedOption: answer.selectedOption,
  }));

  attempt.answerReview = answerReview;
  attempt.obtainedMarks = obtainedMarks;
  attempt.totalMarks = totalMarks;
  attempt.percentage = percentage;
  attempt.status = "submitted";
  attempt.submittedAt = submittedAt;

    await attempt.save();

  // Update Daily Learning Streak Activity
  try {
    await User.findByIdAndUpdate(attempt.student, {
      $set: {
        lastLearningActivityAt: submittedAt,
        streakReminder22SentAt: null,
        streakReminder23SentAt: null,
      },
    });
  } catch (streakError) {
    console.error(
      "Quiz streak activity update error:",
      streakError.message
    );
  }

  // Automatically award eligible quiz badges.
  try {
    await refreshStudentBadges(attempt.student);
  } catch (badgeError) {
    console.error("Quiz badge awarding error:", badgeError.message);
  }

  return {
    attemptId: attempt._id,
    quizTitle: quiz.title,
    obtainedMarks,
    totalMarks,
    percentage,
    answers: answerReview,
    submittedAt: attempt.submittedAt,
    expired,
  };
};

// Read previously saved answers safely
const getSavedAnswers = (attempt, questionCount) => {
  const savedAnswers = new Map();

  for (const answer of attempt.answers || []) {
    const questionIndex = Number(answer.questionIndex);
    const selectedOption = Number(answer.selectedOption);

    if (
      Number.isInteger(questionIndex) &&
      questionIndex >= 0 &&
      questionIndex < questionCount &&
      Number.isInteger(selectedOption) &&
      selectedOption >= 0 &&
      selectedOption <= 3 &&
      !savedAnswers.has(questionIndex)
    ) {
      savedAnswers.set(questionIndex, selectedOption);
    }
  }

  return savedAnswers;
};

// Automatically finalize expired attempts for a quiz
const finalizeExpiredAttempts = async (quiz, attempts) => {
  const now = new Date();

  for (const attempt of attempts) {
    if (
      attempt.status !== "in-progress" ||
      !attempt.expiresAt ||
      now < new Date(attempt.expiresAt)
    ) {
      continue;
    }

    const savedAnswers = getSavedAnswers(
      attempt,
      quiz.questions.length
    );

    await finalizeQuizAttempt(
      quiz,
      attempt,
      savedAnswers,
      now,
      true
    );
  }
};

// Create Quiz
export const createQuiz = async (req, res) => {
  try {
    const validation = await validateQuizData(req.body);

    if (validation.error) {
      return res.status(validation.status || 400).json({
        message: validation.error,
      });
    }

    const quiz = await Quiz.create({
      ...validation.data,
      createdBy: req.user.id,
    });

    if (quiz.isActive !== false) {
  try {
    // Admin creates quiz: Students only.
    // Teacher creates quiz: Students + Admins.
    const recipientRoles =
      req.user.role === "admin"
        ? ["student"]
        : ["student", "admin"];

    const recipients = await User.find({
      role: { $in: recipientRoles },
      _id: { $ne: req.user.id },
    }).select("_id");

    if (recipients.length > 0) {
      await Notification.insertMany(
        recipients.map((user) => ({
          recipient: user._id,
          title: "New Quiz Available",
          message: `A new quiz "${quiz.title}" is now available.`,
          relatedQuiz: quiz._id,
        }))
      );
    }
  } catch (notificationError) {
    console.error(
      "New quiz notification error:",
      notificationError.message
    );
  }
}

    return res.status(201).json({
      message: "Quiz created successfully.",
      quiz,
    });
  } catch (error) {
    console.error("Create quiz error:", error.message);

    return res.status(500).json({
      message: "Server error while creating quiz.",
    });
  }
};

// Get All Quizzes
export const getAllQuizzes = async (req, res) => {
  try {
    let filter = {
      isDeleted: { $ne: true },
    };

    if (req.user.role === "student") {
      filter.isActive = true;
    } else if (req.user.role === "teacher") {
      filter.createdBy = req.user.id;
    }

    const quizzes = await Quiz.find(filter)
      .populate("domain", "name")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    const safeQuizzes =
      req.user.role === "student"
        ? quizzes.map(hideCorrectAnswers)
        : quizzes;

    return res.status(200).json({
      count: safeQuizzes.length,
      quizzes: safeQuizzes,
    });
  } catch (error) {
    console.error("Get quizzes error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching quizzes.",
    });
  }
};

// Get Single Quiz
export const getQuizById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid quiz ID.",
      });
    }

    const quiz = await Quiz.findById(id)
      .populate("domain", "name")
      .populate("createdBy", "name email");

    if (!quiz || quiz.isDeleted) {
      return res.status(404).json({
        message: "Quiz not found.",
      });
    }

    if (req.user.role === "student" && !quiz.isActive) {
      return res.status(404).json({
        message: "This quiz is not available.",
      });
    }

    if (
      req.user.role === "teacher" &&
      quiz.createdBy._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You can only view your own quizzes.",
      });
    }

    return res.status(200).json({
      quiz:
        req.user.role === "student"
          ? hideCorrectAnswers(quiz)
          : quiz,
    });
  } catch (error) {
    console.error("Get quiz error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching quiz.",
    });
  }
};

// Update Quiz
export const updateQuiz = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid quiz ID.",
      });
    }

    const quiz = await Quiz.findById(id);

    if (!quiz || quiz.isDeleted) {
      return res.status(404).json({
        message: "Quiz not found.",
      });
    }

    if (
      req.user.role !== "admin" &&
      quiz.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You can only update your own quizzes.",
      });
    }

    const wasActive = quiz.isActive;

    // Send notifications according to the actor's role.
    // Admin action: Students + quiz creator Teacher.
    // Teacher action: Students + Admins.
    // The actor must never receive their own notification.
    const sendQuizNotification = async (title, message) => {
      try {
        const actorId = req.user.id;
        let recipients = [];

        // Students receive quiz update/deactivation notifications.
        const students = await User.find({
          role: "student",
          _id: { $ne: actorId },
        }).select("_id");

        recipients.push(...students);

        if (req.user.role === "admin") {
          const creatorTeacher = await User.findOne({
            _id: quiz.createdBy,
            role: "teacher",
          }).select("_id");

          if (
            creatorTeacher &&
            creatorTeacher._id.toString() !== actorId.toString()
          ) {
            recipients.push(creatorTeacher);
          }
        } else if (req.user.role === "teacher") {
          // When Teacher updates their own quiz, notify Admins.
          const admins = await User.find({
            role: "admin",
            _id: { $ne: actorId },
          }).select("_id");

          recipients.push(...admins);
        }

        // Remove duplicate recipients.
        const uniqueRecipients = [
          ...new Map(
            recipients.map((user) => [
              user._id.toString(),
              user,
            ])
          ).values(),
        ];

        if (uniqueRecipients.length > 0) {
          await Notification.insertMany(
            uniqueRecipients.map((user) => ({
              recipient: user._id,
              title,
              message,
              relatedQuiz: quiz._id,
            }))
          );
        }
      } catch (notificationError) {
        console.error(
          "Quiz notification error:",
          notificationError.message
        );
      }
    };

    // Allow status-only updates for Activate / Deactivate.
    const isStatusOnlyUpdate =
      Object.keys(req.body).length === 1 &&
      typeof req.body.isActive === "boolean";

    if (isStatusOnlyUpdate) {
      quiz.isActive = req.body.isActive;
      await quiz.save();

      if (wasActive && !quiz.isActive) {
        await sendQuizNotification(
          "Quiz Deactivated",
          `The quiz "${quiz.title}" has been deactivated.`
        );
      } else if (!wasActive && quiz.isActive) {
        await sendQuizNotification(
          "Quiz Activated",
          `The quiz "${quiz.title}" is now available.`
        );
      }

      return res.status(200).json({
        message: quiz.isActive
          ? "Quiz activated successfully."
          : "Quiz deactivated successfully.",
        quiz,
      });
    }

    const now = new Date();

    const expiredAttempts = await QuizAttempt.find({
      quiz: id,
      status: "in-progress",
      expiresAt: { $lte: now },
    });

    if (expiredAttempts.length > 0) {
      await finalizeExpiredAttempts(quiz, expiredAttempts);
    }

    const activeAttempt = await QuizAttempt.findOne({
      quiz: id,
      status: "in-progress",
      $or: [
        { expiresAt: { $gt: now } },
        { expiresAt: null },
        { expiresAt: { $exists: false } },
      ],
    });

    if (activeAttempt) {
      return res.status(409).json({
        message:
          "Quiz cannot be updated while a student is attempting it.",
      });
    }

    const validation = await validateQuizData(req.body);

    if (validation.error) {
      return res.status(validation.status || 400).json({
        message: validation.error,
      });
    }

    Object.assign(quiz, validation.data);

    if (typeof req.body.isActive === "boolean") {
      quiz.isActive = req.body.isActive;
    }

    await quiz.save();

    if (wasActive && !quiz.isActive) {
      await sendQuizNotification(
        "Quiz Deactivated",
        `The quiz "${quiz.title}" has been deactivated.`
      );
    } else {
      await sendQuizNotification(
        "Quiz Updated",
        `The quiz "${quiz.title}" has been updated.`
      );
    }

    return res.status(200).json({
      message: "Quiz updated successfully.",
      quiz,
    });
  } catch (error) {
    console.error("Update quiz error:", error.message);

    return res.status(500).json({
      message: "Server error while updating quiz.",
    });
  }
};

// Delete Quiz (Soft Delete - preserve student progress)
export const deleteQuiz = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid quiz ID.",
      });
    }

    const quiz = await Quiz.findById(id);

    if (!quiz || quiz.isDeleted) {
      return res.status(404).json({
        message: "Quiz not found or already deleted.",
      });
    }

    if (
      req.user.role !== "admin" &&
      quiz.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You can only delete your own quizzes.",
      });
    }

    // Preserve the quiz document and all existing attempts.
    quiz.isDeleted = true;
    quiz.isActive = false;

    await quiz.save();

   // Notify recipients about quiz deletion.
try {
  const students = await User.find({
    role: "student",
    _id: { $ne: req.user.id },
  }).select("_id");

  let recipients = [...students];

  if (req.user.role === "admin") {
    // Admin deletes a Teacher's quiz:
    // Notify Students + that quiz's Teacher.
    const quizTeacher = await User.findOne({
      _id: quiz.createdBy,
      role: "teacher",
    }).select("_id");

    if (quizTeacher) {
      recipients.push(quizTeacher);
    }
  } else if (req.user.role === "teacher") {
    // Teacher deletes own quiz:
    // Preserve existing Students + Admins notification.
    const admins = await User.find({
      role: "admin",
      _id: { $ne: req.user.id },
    }).select("_id");

    recipients.push(...admins);
  }

  // Remove duplicate recipients.
  const uniqueRecipients = [
    ...new Map(
      recipients.map((user) => [
        user._id.toString(),
        user,
      ])
    ).values(),
  ];

  if (uniqueRecipients.length > 0) {
    await Notification.insertMany(
      uniqueRecipients.map((user) => ({
        recipient: user._id,
        title: "Quiz Deleted",
        message: `The quiz "${quiz.title}" has been deleted.`,
        relatedQuiz: quiz._id,
      }))
    );
  }
} catch (notificationError) {
  console.error(
    "Quiz deletion notification error:",
    notificationError.message
  );
}

    return res.status(200).json({
      message:
        "Quiz deleted successfully. Previous student attempts and progress have been preserved.",
    });
  } catch (error) {
    console.error("Delete quiz error:", error.message);

    return res.status(500).json({
      message: "Server error while deleting quiz.",
    });
  }
};

// Start Quiz
export const startQuiz = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can start quizzes.",
      });
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid quiz ID.",
      });
    }

    const quiz = await Quiz.findById(id)
      .populate("domain", "name")
      .populate("createdBy", "name");

    if (!quiz || !quiz.isActive || quiz.isDeleted) {
      return res.status(404).json({
        message: "Quiz is not available.",
      });
    }

    const existingActiveAttempt = await QuizAttempt.findOne({
      quiz: id,
      student: req.user.id,
      status: "in-progress",
    });

    if (existingActiveAttempt) {
      const now = new Date();

      if (
        existingActiveAttempt.expiresAt &&
        now < existingActiveAttempt.expiresAt
      ) {
        return res.status(200).json({
          message: "Your quiz is already in progress.",
          attemptId: existingActiveAttempt._id,
          startedAt: existingActiveAttempt.startedAt,
          expiresAt: existingActiveAttempt.expiresAt,
          quiz: hideCorrectAnswers(quiz),
        });
      }

      const savedAnswers = getSavedAnswers(
        existingActiveAttempt,
        quiz.questions.length
      );

      const expiredResult = await finalizeQuizAttempt(
        quiz,
        existingActiveAttempt,
        savedAnswers,
        now,
        true
      );

      if (!quiz.allowRetakes) {
        return res.status(409).json({
          message:
            "Your previous quiz attempt expired and has been submitted. Retakes are not allowed.",
          expired: true,
          result: expiredResult,
        });
      }
    }

    if (!quiz.allowRetakes) {
      const previousAttempt = await QuizAttempt.findOne({
        quiz: id,
        student: req.user.id,
        status: "submitted",
      });

      if (previousAttempt) {
        return res.status(409).json({
          message: "You have already attempted this quiz.",
        });
      }
    }

    const startedAt = new Date();

    const expiresAt = new Date(
      startedAt.getTime() + quiz.timeLimit * 60 * 1000
    );

    const attempt = await QuizAttempt.create({
      quiz: quiz._id,
      student: req.user.id,
      answers: [],
      obtainedMarks: 0,
      totalMarks: 0,
      percentage: 0,
      status: "in-progress",
      startedAt,
      expiresAt,
    });

    return res.status(201).json({
      message: "Quiz started successfully.",
      attemptId: attempt._id,
      startedAt,
      expiresAt,
      quiz: hideCorrectAnswers(quiz),
    });
  } catch (error) {
    console.error("Start quiz error:", error.message);

    return res.status(500).json({
      message: "Server error while starting quiz.",
    });
  }
};

// Submit Quiz
export const submitQuiz = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        message: "Only students can submit quizzes.",
      });
    }

    const { id } = req.params;
    const { answers } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid quiz ID.",
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        message: "Please provide your quiz answers.",
      });
    }

    // Do not reject a deleted quiz here:
    // existing in-progress attempts must still be submittable.
    const quiz = await Quiz.findById(id);

    if (!quiz) {
      return res.status(404).json({
        message: "Quiz not found.",
      });
    }

    const attempt = await QuizAttempt.findOne({
      quiz: id,
      student: req.user.id,
      status: "in-progress",
    });

    if (!attempt) {
      return res.status(404).json({
        message: "No active quiz attempt found.",
      });
    }

    const now = new Date();
    const isExpired = now >= attempt.expiresAt;

    const submittedAnswers = new Map();

    for (const answer of answers) {
      const questionIndex = Number(answer.questionIndex);
      const selectedOption = Number(answer.selectedOption);

      if (
        !Number.isInteger(questionIndex) ||
        questionIndex < 0 ||
        questionIndex >= quiz.questions.length ||
        !Number.isInteger(selectedOption) ||
        selectedOption < 0 ||
        selectedOption > 3 ||
        submittedAnswers.has(questionIndex)
      ) {
        return res.status(400).json({
          message: "Invalid or duplicate quiz answers.",
        });
      }

      submittedAnswers.set(questionIndex, selectedOption);
    }

    if (!isExpired && submittedAnswers.size !== quiz.questions.length) {
      return res.status(400).json({
        message: "Please answer all questions before submitting.",
      });
    }

    const result = await finalizeQuizAttempt(
      quiz,
      attempt,
      submittedAnswers,
      now,
      isExpired
    );

    try {
      const student = await User.findById(req.user.id).select("name");
      const admins = await User.find({
        role: "admin",
      }).select("_id");

      const recipients = [
        { _id: quiz.createdBy },
        ...admins,
      ];

      const uniqueRecipients = [
        ...new Map(
          recipients.map((user) => [
            user._id.toString(),
            user,
          ])
        ).values(),
      ];

      const score = result.obtainedMarks;
      const total = result.totalMarks;
      const percentage = result.percentage;

      const submittedAt = new Date().toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      });

      await Notification.insertMany(
        uniqueRecipients.map((user) => ({
          recipient: user._id,
          title: "Student Submitted Quiz",
          message: `${student?.name || "A student"} submitted "${quiz.title}". Score: ${score}/${total} (${percentage}%). Submitted on: ${submittedAt}.`,
          relatedQuiz: quiz._id,
        }))
      );
    } catch (notificationError) {
      console.error(
        "Quiz submission notification error:",
        notificationError.message
      );
    }

    return res.status(200).json({
      message: isExpired
        ? "Quiz time expired. Your attempt has been submitted."
        : "Quiz submitted successfully.",
      result,
    });
  } catch (error) {
    console.error("Submit quiz error:", error.message);

    return res.status(500).json({
      message: "Server error while submitting quiz.",
    });
  }
};

// Get Quiz Attempts
export const getQuizAttempts = async (req, res) => {
  try {
    const { id } = req.params;

    if (id && !mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid quiz ID.",
      });
    }

    let filter = {};

    if (req.user.role === "student") {
      filter.student = req.user.id;
      filter.hiddenFromStudent = { $ne: true };

      if (id) {
        filter.quiz = id;
      }
    } else if (req.user.role === "teacher") {
      // Include deleted quizzes so teachers retain historical access.
      const teacherQuizzes = await Quiz.find({
        createdBy: req.user.id,
      }).select("_id");

      const quizIds = teacherQuizzes.map((quiz) => quiz._id);

      if (
        id &&
        !quizIds.some((quizId) => quizId.toString() === id)
      ) {
        return res.status(403).json({
          message: "You can only view attempts for your own quizzes.",
        });
      }

      filter.quiz = id ? id : { $in: quizIds };
    } else if (id) {
      filter.quiz = id;
    }

    const attempts = await QuizAttempt.find(filter)
      .populate("student", "name email")
      .populate({
        path: "quiz",
        select: "title domain difficulty",
        populate: {
          path: "domain",
          select: "name",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: attempts.length,
      attempts,
    });
  } catch (error) {
    console.error("Get quiz attempts error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching quiz attempts.",
    });
  }
};

// Get Student Quiz Progress (includes cleared history)
export const getStudentQuizProgress = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({
      student: req.user.id,
      status: "submitted",
    })
      .select("quiz percentage status createdAt")
      .populate({
        path: "quiz",
        select: "title domain difficulty",
        populate: {
          path: "domain",
          select: "name",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: attempts.length,
      attempts,
    });
  } catch (error) {
    console.error("Get student quiz progress error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching quiz progress.",
    });
  }
};
