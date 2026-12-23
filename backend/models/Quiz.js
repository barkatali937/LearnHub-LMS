
import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: true,
        trim: true,
    },
    options: {
        type: [String],
        required: true,
        validate: {
            validator: (options) =>
                options.length === 4 && options.every((option) => option.trim()),
            message: "Each question must have exactly 4 non-empty options.",
        },
    },
    correctAnswer: {
        type: Number,
        required: true,
        min: 0,
        max: 3,
    },
    marks: {
        type: Number,
        required: true,
        min: 1,
        default: 1,
    },
});

const quizSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
            default: "",
        },
        domain: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Domain",
            required: true,
        },
        difficulty: {
            type: String,
            enum: ["beginner", "intermediate", "advanced"],
            default: "beginner",
        },
        questions: {
            type: [questionSchema],
            required: true,
            validate: {
                validator: (questions) => questions.length > 0,
                message: "Quiz must contain at least one question.",
            },
        },
        timeLimit: {
            type: Number,
            required: true,
            min: 1,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        allowRetakes: {
            type: Boolean,
            default: false,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

const Quiz = mongoose.model("Quiz", quizSchema);

export default Quiz;
