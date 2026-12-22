
import mongoose from "mongoose";

const quizAttemptSchema = new mongoose.Schema(
    {
        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quiz",
            required: true,
        },
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        answers: [
            {
                questionIndex: {
                    type: Number,
                    required: true,
                },
                selectedOption: {
                    type: Number,
                    required: true,
                    min: -1,
                    max: 3,
                },
            },
        ],

        // Saved question-wise result review
        answerReview: [
            {
                questionIndex: Number,
                questionText: String,
                options: [String],
                selectedOption: {
                    type: Number,
                    min: -1,
                    max: 3,
                },
                correctAnswer: {
                    type: Number,
                    min: 0,
                    max: 3,
                },
                isCorrect: Boolean,
                marks: Number,
                obtainedMarks: Number,
            },
        ],

        obtainedMarks: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalMarks: {
            type: Number,
            default: 0,
            min: 0,
        },
        percentage: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },
        status: {
            type: String,
            enum: ["in-progress", "submitted"],
            default: "in-progress",
        },
        startedAt: {
            type: Date,
            required: true,
            default: Date.now,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        submittedAt: {
            type: Date,
            default: null,
        },
        hiddenFromStudent: {
            type: Boolean,
            default: false,
        },
        historyHiddenAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

quizAttemptSchema.index({ quiz: 1, student: 1 });

const QuizAttempt = mongoose.model("QuizAttempt", quizAttemptSchema);

export default QuizAttempt;
