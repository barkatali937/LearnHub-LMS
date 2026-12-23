
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import "./Quiz.css";
import API_BASE_URL from "../api.js";

const API = API_BASE_URL;
const STUDENTS_PER_PAGE = 5;

const emptyQuestion = () => ({
    questionText: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
    marks: 1,
});

const emptyForm = {
    title: "",
    description: "",
    domain: "",
    difficulty: "beginner",
    timeLimit: 10,
    allowRetakes: false,
    questions: [emptyQuestion()],
};

function Quizzes({ embedded = false }) {
    const { user, token } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const quizFormRef = useRef(null);

    const role = user?.role;
    const canManage = role === "admin" || role === "teacher";

    const [quizzes, setQuizzes] = useState([]);
    const [domains, setDomains] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [togglingId, setTogglingId] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    const [quizSearch, setQuizSearch] = useState("");

    const [results, setResults] = useState({});
    const [loadingResults, setLoadingResults] = useState(null);
    const [expandedStudents, setExpandedStudents] = useState({});
    const [resultSearch, setResultSearch] = useState({});
    const [resultPages, setResultPages] = useState({});

    const [deletingId, setDeletingId] = useState(null);


    const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
    };

    const getList = (data, keys) => {
        if (Array.isArray(data)) return data;

        for (const key of keys) {
            if (Array.isArray(data?.[key])) return data[key];
        }

        return [];
    };

    const loadQuizzes = async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API}/api/quizzes`, { headers });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load quizzes.");
            }

            setQuizzes(getList(data, ["quizzes", "data"]));
        } catch (err) {
            showToast(err.message || "Unable to load quizzes.", "error");
        } finally {
            setLoading(false);
        }
    };

    const loadDomains = async () => {
        if (!canManage) return;

        try {
            const response = await fetch(`${API}/api/domains`, { headers });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load domains.");
            }

            setDomains(getList(data, ["domains", "data"]));
        } catch (err) {
            showToast(err.message || "Unable to load domains.", "error");
        }
    };

    useEffect(() => {
        if (!token) return;

        loadQuizzes();
        loadDomains();
    }, [token, role]);

    useEffect(() => {
        if (showForm && editingId) {
            requestAnimationFrame(() => {
                quizFormRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            });
        }
    }, [showForm, editingId]);

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
        setShowForm(false);
    };

    const updateQuestion = (index, field, value) => {
        setForm((current) => ({
            ...current,
            questions: current.questions.map((question, i) =>
                i === index ? { ...question, [field]: value } : question
            ),
        }));
    };

    const updateOption = (questionIndex, optionIndex, value) => {
        setForm((current) => ({
            ...current,
            questions: current.questions.map((question, i) => {
                if (i !== questionIndex) return question;

                const options = [...question.options];
                options[optionIndex] = value;

                return { ...question, options };
            }),
        }));
    };

    const addQuestion = () => {
        setForm((current) => ({
            ...current,
            questions: [...current.questions, emptyQuestion()],
        }));
    };

    const removeQuestion = (index) => {
        if (form.questions.length === 1) return;

        setForm((current) => ({
            ...current,
            questions: current.questions.filter((_, i) => i !== index),
        }));
    };

    const handleEdit = (quiz) => {
        setEditingId(quiz._id);

        setForm({
            title: quiz.title || "",
            description: quiz.description || "",
            domain: quiz.domain?._id || quiz.domain || "",
            difficulty: quiz.difficulty || "beginner",
            timeLimit: quiz.timeLimit || 10,
            allowRetakes: quiz.allowRetakes === true,
            questions: (quiz.questions || []).map((question) => ({
                questionText: question.questionText || "",
                options: [...(question.options || ["", "", "", ""])],
                correctAnswer: question.correctAnswer ?? 0,
                marks: question.marks || 1,
            })),
        });

        setShowForm(true);
        showToast("Quiz details loaded for editing.", "info");
    };

    const handleSave = async (event) => {
        event.preventDefault();

        if (!form.domain) {
            showToast("Please select a domain.", "warning");
            return;
        }

        if (!form.questions.length) {
            showToast("Add at least one question.", "warning");
            return;
        }

        const invalidQuestion = form.questions.some(
            (question) =>
                !question.questionText.trim() ||
                question.options.length !== 4 ||
                question.options.some((option) => !option.trim())
        );

        if (invalidQuestion) {
            showToast(
                "Complete every question and all four options.",
                "warning"
            );
            return;
        }

        try {
            setSaving(true);

            const payload = {
                ...form,
                timeLimit: Number(form.timeLimit),
                questions: form.questions.map((question) => ({
                    ...question,
                    correctAnswer: Number(question.correctAnswer),
                    marks: Number(question.marks),
                })),
            };

            const url = editingId
                ? `${API}/api/quizzes/${editingId}`
                : `${API}/api/quizzes`;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers,
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save quiz.");
            }

            showToast(
                editingId
                    ? "Quiz updated successfully."
                    : "Quiz created successfully.",
                "success"
            );

            resetForm();
            await loadQuizzes();
        } catch (err) {
            showToast(err.message || "Unable to save quiz.", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (quiz) => {
        const currentlyActive = quiz.isActive !== false;
        const nextStatus = !currentlyActive;

        const confirmed = window.confirm(
            nextStatus
                ? "Are you sure you want to activate this quiz?"
                : "Are you sure you want to deactivate this quiz? Existing results will be preserved."
        );

        if (!confirmed) return;

        try {
            setTogglingId(quiz._id);

            const response = await fetch(`${API}/api/quizzes/${quiz._id}`, {
                method: "PUT",
                headers,
                body: JSON.stringify({ isActive: nextStatus }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    `Unable to ${nextStatus ? "activate" : "deactivate"} quiz.`
                );
            }

            showToast(
                data.message ||
                `Quiz ${nextStatus ? "activated" : "deactivated"} successfully.`,
                "success"
            );

            await loadQuizzes();
        } catch (err) {
            showToast(err.message || "Unable to update quiz status.", "error");
        } finally {
            setTogglingId(null);
        }
    };

    const handleDelete = async (quiz) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${quiz.title}"?\n\n` +
            "This quiz will be removed from the quiz list.\n\n" +
            "Existing student attempts, marks, feedback and progress will be preserved."
        );

        if (!confirmed) return;

        try {
            setDeletingId(quiz._id);

            const response = await fetch(`${API}/api/quizzes/${quiz._id}`, {
                method: "DELETE",
                headers,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete quiz.");
            }

            // Remove the deleted quiz from the current list.
            setQuizzes((current) =>
                current.filter((item) => item._id !== quiz._id)
            );

            // Clear its locally displayed results.
            setResults((current) => {
                const updated = { ...current };
                delete updated[quiz._id];
                return updated;
            });

            setExpandedStudents((current) => {
                const updated = { ...current };
                delete updated[quiz._id];
                return updated;
            });

            setResultSearch((current) => {
                const updated = { ...current };
                delete updated[quiz._id];
                return updated;
            });

            setResultPages((current) => {
                const updated = { ...current };
                delete updated[quiz._id];
                return updated;
            });

            if (editingId === quiz._id) {
                resetForm();
            }

            showToast(
                data.message || "Quiz deleted successfully.",
                "success"
            );
        } catch (err) {
            showToast(err.message || "Unable to delete quiz.", "error");
        } finally {
            setDeletingId(null);
        }
    };

    const handleStart = async (quizId) => {
        try {
            const response = await fetch(`${API}/api/quizzes/${quizId}/start`, {
                method: "POST",
                headers,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to start quiz.");
            }

            navigate(`/quiz/${quizId}/attempt`);
        } catch (err) {
            showToast(err.message || "Unable to start quiz.", "error");
        }
    };

    const fetchResults = async (quizId) => {
        try {
            setLoadingResults(quizId);

            const response = await fetch(
                `${API}/api/quizzes/${quizId}/attempts`,
                { headers }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load results.");
            }

            setResults((current) => ({
                ...current,
                [quizId]: getList(data, ["attempts", "results", "data"]),
            }));

            setExpandedStudents((current) => ({
                ...current,
                [quizId]: {},
            }));

            setResultPages((current) => ({
                ...current,
                [quizId]: 1,
            }));

            showToast("Student results loaded successfully.", "success");
        } catch (err) {
            showToast(err.message || "Unable to load results.", "error");
        } finally {
            setLoadingResults(null);
        }
    };

    const handleResults = async (quizId) => {
        if (Object.prototype.hasOwnProperty.call(results, quizId)) {
            setResults((current) => {
                const updated = { ...current };
                delete updated[quizId];
                return updated;
            });

            setExpandedStudents((current) => {
                const updated = { ...current };
                delete updated[quizId];
                return updated;
            });

            setResultSearch((current) => {
                const updated = { ...current };
                delete updated[quizId];
                return updated;
            });

            setResultPages((current) => {
                const updated = { ...current };
                delete updated[quizId];
                return updated;
            });

            showToast("Results hidden.", "info");
            return;
        }

        await fetchResults(quizId);
    };

    const getDomainName = (domain) => {
        if (!domain) return "General";
        if (typeof domain === "string") return domain;
        return domain.name || domain.title || "General";
    };

    const getCreatorName = (creator) => {
        if (!creator) return "Not available";
        if (typeof creator === "string") return "Not available";

        return creator.name || creator.email || "Not available";
    };

    const getStudentGroups = (attempts = []) => {
        const groups = new Map();

        attempts.forEach((attempt) => {
            const student = attempt.student || {};

            const studentId =
                student._id ||
                student.id ||
                student.email ||
                student.name ||
                "unknown-student";

            if (!groups.has(String(studentId))) {
                groups.set(String(studentId), {
                    student,
                    attempts: [],
                });
            }

            groups.get(String(studentId)).attempts.push(attempt);
        });

        return Array.from(groups.values())
            .map((group) => ({
                ...group,
                attempts: [...group.attempts].sort((a, b) => {
                    const dateA = new Date(
                        a.submittedAt || a.createdAt || a.updatedAt || 0
                    ).getTime();

                    const dateB = new Date(
                        b.submittedAt || b.createdAt || b.updatedAt || 0
                    ).getTime();

                    return dateB - dateA;
                }),
            }))
            .sort((a, b) => {
                const dateA = new Date(
                    a.attempts[0]?.submittedAt ||
                    a.attempts[0]?.createdAt ||
                    0
                ).getTime();

                const dateB = new Date(
                    b.attempts[0]?.submittedAt ||
                    b.attempts[0]?.createdAt ||
                    0
                ).getTime();

                return dateB - dateA;
            });
    };

    const formatAttemptDate = (attempt) => {
        const dateValue =
            attempt.submittedAt || attempt.createdAt || attempt.updatedAt;

        if (!dateValue) return "Date unavailable";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) return "Date unavailable";

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const toggleStudentHistory = (quizId, studentId) => {
        setExpandedStudents((current) => ({
            ...current,
            [quizId]: {
                ...(current[quizId] || {}),
                [studentId]: !(current[quizId] || {})[studentId],
            },
        }));
    };

    const handleResultSearch = (quizId, value) => {
        setResultSearch((current) => ({
            ...current,
            [quizId]: value,
        }));

        setResultPages((current) => ({
            ...current,
            [quizId]: 1,
        }));
    };

    const handleResultPage = (quizId, page) => {
        setResultPages((current) => ({
            ...current,
            [quizId]: page,
        }));
    };

    const normalizedQuizSearch = quizSearch.trim().toLowerCase();

    const filteredQuizzes = quizzes.filter((quiz) => {
        if (!normalizedQuizSearch) return true;

        const searchableText = [
            quiz.title,
            quiz.description,
            getDomainName(quiz.domain),
            getCreatorName(quiz.createdBy),
            quiz.difficulty,
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        return searchableText.includes(normalizedQuizSearch);
    });

    return (
        <div className={`quiz-page ${embedded ? "quiz-embedded" : ""}`}>
            <div className="quiz-header">
                <div>
                    <span className="quiz-eyebrow">LEARNING ASSESSMENT</span>
                    <h1>Quizzes</h1>
                    <p>
                        {role === "student"
                            ? "Test your knowledge and check your progress."
                            : "Create quizzes and monitor student performance."}
                    </p>
                </div>

                {canManage && (
                    <button
                        type="button"
                        className="quiz-primary-btn"
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                        }}
                    >
                        + Create Quiz
                    </button>
                )}
            </div>

            {canManage && showForm && (
                <section
                    ref={quizFormRef}
                    className="quiz-form-card"
                    style={{ scrollMarginTop: "24px" }}
                >
                    <div className="quiz-section-heading">
                        <div>
                            <h2>{editingId ? "Edit Quiz" : "Create New Quiz"}</h2>
                            <p>Enter quiz details and add your MCQ questions.</p>
                        </div>

                        <button
                            type="button"
                            className="quiz-secondary-btn"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>
                    </div>

                    <form onSubmit={handleSave}>
                        <div className="quiz-form-grid">
                            <label>
                                Quiz Title
                                <input
                                    required
                                    value={form.title}
                                    onChange={(e) =>
                                        setForm({ ...form, title: e.target.value })
                                    }
                                    placeholder="Enter quiz title"
                                />
                            </label>

                            <label>
                                Domain
                                <select
                                    required
                                    value={form.domain}
                                    onChange={(e) =>
                                        setForm({ ...form, domain: e.target.value })
                                    }
                                >
                                    <option value="">Select domain</option>
                                    {domains.map((domain) => (
                                        <option key={domain._id} value={domain._id}>
                                            {domain.name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                Difficulty
                                <select
                                    value={form.difficulty}
                                    onChange={(e) =>
                                        setForm({ ...form, difficulty: e.target.value })
                                    }
                                >
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </label>

                            <label>
                                Time Limit (minutes)
                                <input
                                    type="number"
                                    min="1"
                                    required
                                    value={form.timeLimit}
                                    onChange={(e) =>
                                        setForm({ ...form, timeLimit: e.target.value })
                                    }
                                />
                            </label>
                        </div>

                        <label className="quiz-full-label">
                            Description
                            <textarea
                                value={form.description}
                                onChange={(e) =>
                                    setForm({ ...form, description: e.target.value })
                                }
                                placeholder="Describe this quiz..."
                                rows="3"
                            />
                        </label>

                        <label className="quiz-retake-option">
                            <input
                                type="checkbox"
                                checked={form.allowRetakes}
                                onChange={(e) =>
                                    setForm({ ...form, allowRetakes: e.target.checked })
                                }
                            />
                            Allow students to retake this quiz
                        </label>

                        <div className="quiz-questions-heading">
                            <h3>Questions ({form.questions.length})</h3>
                            <button
                                type="button"
                                className="quiz-secondary-btn"
                                onClick={addQuestion}
                            >
                                + Add Question
                            </button>
                        </div>

                        {form.questions.map((question, index) => (
                            <div className="quiz-question-editor" key={index}>
                                <div className="quiz-question-editor-heading">
                                    <h4>Question {index + 1}</h4>

                                    <button
                                        type="button"
                                        className="quiz-remove-btn"
                                        disabled={form.questions.length === 1}
                                        onClick={() => removeQuestion(index)}
                                    >
                                        Remove
                                    </button>
                                </div>

                                <label>
                                    Question
                                    <textarea
                                        required
                                        rows="2"
                                        value={question.questionText}
                                        onChange={(e) =>
                                            updateQuestion(index, "questionText", e.target.value)
                                        }
                                        placeholder="Enter your question"
                                    />
                                </label>

                                <div className="quiz-options-grid">
                                    {question.options.map((option, optionIndex) => (
                                        <label key={optionIndex}>
                                            Option {optionIndex + 1}
                                            <input
                                                required
                                                value={option}
                                                onChange={(e) =>
                                                    updateOption(index, optionIndex, e.target.value)
                                                }
                                                placeholder={`Enter option ${optionIndex + 1}`}
                                            />
                                        </label>
                                    ))}
                                </div>

                                <div className="quiz-form-grid">
                                    <label>
                                        Correct Answer
                                        <select
                                            value={question.correctAnswer}
                                            onChange={(e) =>
                                                updateQuestion(
                                                    index,
                                                    "correctAnswer",
                                                    Number(e.target.value)
                                                )
                                            }
                                        >
                                            {question.options.map((_, optionIndex) => (
                                                <option key={optionIndex} value={optionIndex}>
                                                    Option {optionIndex + 1}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label>
                                        Marks
                                        <input
                                            type="number"
                                            min="1"
                                            required
                                            value={question.marks}
                                            onChange={(e) =>
                                                updateQuestion(index, "marks", e.target.value)
                                            }
                                        />
                                    </label>
                                </div>
                            </div>
                        ))}

                        <button
                            type="submit"
                            className="quiz-primary-btn"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Quiz"
                                    : "Create Quiz"}
                        </button>
                    </form>
                </section>
            )}

            <section className="quiz-list-section">
                <div className="quiz-section-heading">
                    <div>
                        <h2>{role === "student" ? "Available Quizzes" : "All Quizzes"}</h2>
                        <p>
                            {filteredQuizzes.length} of {quizzes.length} quiz(es)
                        </p>
                    </div>
                </div>

                <div className="quiz-search-wrapper">
                    <input
                        type="search"
                        className="quiz-search-input"
                        placeholder="Search by quiz title, domain, teacher or difficulty..."
                        value={quizSearch}
                        onChange={(e) => setQuizSearch(e.target.value)}
                        aria-label="Search quizzes"
                    />

                    {quizSearch && (
                        <button
                            type="button"
                            className="quiz-search-clear"
                            onClick={() => setQuizSearch("")}
                        >
                            Clear
                        </button>
                    )}
                </div>

                {loading ? (
                    <p className="quiz-empty">Loading quizzes...</p>
                ) : quizzes.length === 0 ? (
                    <p className="quiz-empty">No quizzes available right now.</p>
                ) : filteredQuizzes.length === 0 ? (
                    <p className="quiz-empty">
                        No quizzes match "{quizSearch}". Try another search.
                    </p>
                ) : (
                    <div className="quiz-card-grid">
                        {filteredQuizzes.map((quiz) => {
                            const isResultsVisible =
                                Object.prototype.hasOwnProperty.call(results, quiz._id);

                            const studentGroups = getStudentGroups(
                                results[quiz._id] || []
                            );

                            const currentResultSearch = (
                                resultSearch[quiz._id] || ""
                            ).trim().toLowerCase();

                            const filteredStudentGroups = studentGroups.filter((group) => {
                                if (!currentResultSearch) return true;

                                const searchableText = [
                                    group.student?.name,
                                    group.student?.email,
                                ]
                                    .filter(Boolean)
                                    .join(" ")
                                    .toLowerCase();

                                return searchableText.includes(currentResultSearch);
                            });

                            const totalPages = Math.max(
                                1,
                                Math.ceil(
                                    filteredStudentGroups.length / STUDENTS_PER_PAGE
                                )
                            );

                            const currentPage = Math.min(
                                resultPages[quiz._id] || 1,
                                totalPages
                            );

                            const startIndex =
                                (currentPage - 1) * STUDENTS_PER_PAGE;

                            const visibleStudentGroups = filteredStudentGroups.slice(
                                startIndex,
                                startIndex + STUDENTS_PER_PAGE
                            );

                            return (
                                <article className="quiz-card" key={quiz._id}>
                                    <div className="quiz-card-top">
                                        <span className={`quiz-difficulty ${quiz.difficulty}`}>
                                            {quiz.difficulty}
                                        </span>

                                        {quiz.isActive === false && (
                                            <span className="quiz-inactive">Inactive</span>
                                        )}
                                    </div>

                                    <h3>{quiz.title}</h3>

                                    <p className="quiz-card-description">
                                        {quiz.description || "No description provided."}
                                    </p>

                                    <div className="quiz-meta">
                                        <span>{getDomainName(quiz.domain)}</span>
                                        <span>{quiz.questions?.length || 0} Questions</span>
                                        <span>{quiz.timeLimit} Minutes</span>
                                    </div>

                                    <div className="quiz-card-creator">
                                        <span className="quiz-creator-label">Created by:</span>
                                        <strong className="quiz-creator-name">
                                            {getCreatorName(quiz.createdBy)}
                                        </strong>
                                    </div>

                                    <div className="quiz-card-actions">
                                        {role === "student" && quiz.isActive !== false && (
                                            <button
                                                type="button"
                                                className="quiz-primary-btn"
                                                onClick={() => handleStart(quiz._id)}
                                            >
                                                Start Quiz
                                            </button>
                                        )}

                                        {canManage && (
                                            <>
                                                <button
                                                    type="button"
                                                    className="quiz-secondary-btn"
                                                    onClick={() => handleEdit(quiz)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className={
                                                        quiz.isActive === false
                                                            ? "quiz-primary-btn"
                                                            : "quiz-danger-btn"
                                                    }
                                                    disabled={togglingId === quiz._id}
                                                    onClick={() => handleToggleActive(quiz)}
                                                >
                                                    {togglingId === quiz._id
                                                        ? "Please wait..."
                                                        : quiz.isActive === false
                                                            ? "Activate"
                                                            : "Deactivate"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="quiz-secondary-btn"
                                                    disabled={loadingResults === quiz._id}
                                                    onClick={() => handleResults(quiz._id)}
                                                >
                                                    {loadingResults === quiz._id
                                                        ? "Loading..."
                                                        : isResultsVisible
                                                            ? "Hide Results"
                                                            : "View Results"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="quiz-danger-btn"
                                                    disabled={deletingId === quiz._id}
                                                    onClick={() => handleDelete(quiz)}
                                                >
                                                    {deletingId === quiz._id ? "Deleting..." : "Delete"}
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    {isResultsVisible && (
                                        <div className="quiz-results">
                                            <div className="quiz-results-heading">
                                                <div>
                                                    <h4>Student Results</h4>
                                                    <p>
                                                        {studentGroups.length} student(s) · Latest
                                                        attempt shown
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="quiz-refresh-results"
                                                    disabled={loadingResults === quiz._id}
                                                    onClick={() => fetchResults(quiz._id)}
                                                    title="Refresh results"
                                                >
                                                    {loadingResults === quiz._id
                                                        ? "Refreshing..."
                                                        : "↻ Refresh"}
                                                </button>
                                            </div>

                                            <div className="quiz-results-search-wrapper">
                                                <input
                                                    type="search"
                                                    className="quiz-results-search"
                                                    placeholder="Search student by name or email..."
                                                    value={resultSearch[quiz._id] || ""}
                                                    onChange={(e) =>
                                                        handleResultSearch(quiz._id, e.target.value)
                                                    }
                                                    aria-label="Search students"
                                                />

                                                {resultSearch[quiz._id] && (
                                                    <button
                                                        type="button"
                                                        className="quiz-search-clear"
                                                        onClick={() =>
                                                            handleResultSearch(quiz._id, "")
                                                        }
                                                    >
                                                        Clear
                                                    </button>
                                                )}
                                            </div>


                                            {studentGroups.length === 0 ? (
                                                <p className="quiz-no-results">
                                                    No attempts recorded yet.
                                                </p>
                                            ) : filteredStudentGroups.length === 0 ? (
                                                <p className="quiz-no-results">
                                                    No students match "{resultSearch[quiz._id]}".
                                                </p>
                                            ) : (
                                                <>
                                                    <div className="quiz-student-results">
                                                        {visibleStudentGroups.map((group) => {
                                                            const latestAttempt = group.attempts[0];

                                                            const studentId = String(
                                                                group.student?._id ||
                                                                group.student?.id ||
                                                                group.student?.email ||
                                                                group.student?.name ||
                                                                "unknown-student"
                                                            );

                                                            const isExpanded =
                                                                expandedStudents[quiz._id]?.[studentId] ===
                                                                true;

                                                            const studentName =
                                                                group.student?.name ||
                                                                group.student?.email ||
                                                                "Student";

                                                            return (
                                                                <div
                                                                    className="quiz-student-result"
                                                                    key={studentId}
                                                                >
                                                                    <div className="quiz-student-result-main">
                                                                        <div className="quiz-student-info">
                                                                            <div className="quiz-student-avatar">
                                                                                {studentName
                                                                                    .charAt(0)
                                                                                    .toUpperCase()}
                                                                            </div>

                                                                            <div>
                                                                                <strong>{studentName}</strong>
                                                                                {group.student?.email &&
                                                                                    group.student?.name && (
                                                                                        <span>
                                                                                            {group.student.email}
                                                                                        </span>
                                                                                    )}
                                                                                <span>
                                                                                    {group.attempts.length} attempt
                                                                                    {group.attempts.length === 1
                                                                                        ? ""
                                                                                        : "s"}
                                                                                </span>
                                                                            </div>
                                                                        </div>

                                                                        <div className="quiz-latest-score">
                                                                            <strong>
                                                                                {latestAttempt.obtainedMarks ?? 0} /{" "}
                                                                                {latestAttempt.totalMarks ?? 0}
                                                                            </strong>
                                                                            <span>
                                                                                {Number(
                                                                                    latestAttempt.percentage ?? 0
                                                                                ).toFixed(0)}
                                                                                %
                                                                            </span>
                                                                        </div>
                                                                    </div>

                                                                    <div className="quiz-student-result-footer">
                                                                        <span>
                                                                            Latest:{" "}
                                                                            {formatAttemptDate(latestAttempt)}
                                                                        </span>

                                                                        {group.attempts.length > 1 && (
                                                                            <button
                                                                                type="button"
                                                                                className="quiz-history-toggle"
                                                                                onClick={() =>
                                                                                    toggleStudentHistory(
                                                                                        quiz._id,
                                                                                        studentId
                                                                                    )
                                                                                }
                                                                            >
                                                                                {isExpanded
                                                                                    ? "Hide Attempt History ↑"
                                                                                    : "View Attempt History ↓"}
                                                                            </button>
                                                                        )}
                                                                    </div>

                                                                    {isExpanded && (
                                                                        <div className="quiz-attempt-history">
                                                                            <div className="quiz-history-heading">
                                                                                <strong>Attempt History</strong>
                                                                                <span>
                                                                                    {group.attempts.length} total
                                                                                    attempts
                                                                                </span>
                                                                            </div>

                                                                            {group.attempts.map(
                                                                                (attempt, index) => (
                                                                                    <div
                                                                                        className="quiz-history-row"
                                                                                        key={attempt._id || index}
                                                                                    >
                                                                                        <div className="quiz-history-attempt">
                                                                                            <span className="quiz-attempt-number">
                                                                                                {index + 1}
                                                                                            </span>

                                                                                            <div>
                                                                                                <strong>
                                                                                                    {index === 0
                                                                                                        ? "Latest Attempt"
                                                                                                        : `Attempt ${index + 1}`}
                                                                                                </strong>
                                                                                                <span>
                                                                                                    {formatAttemptDate(
                                                                                                        attempt
                                                                                                    )}
                                                                                                </span>
                                                                                            </div>
                                                                                        </div>

                                                                                        <div className="quiz-history-score">
                                                                                            <strong>
                                                                                                {attempt.obtainedMarks ?? 0}{" "}
                                                                                                /{" "}
                                                                                                {attempt.totalMarks ?? 0}
                                                                                            </strong>
                                                                                            <span>
                                                                                                {Number(
                                                                                                    attempt.percentage ?? 0
                                                                                                ).toFixed(0)}
                                                                                                %
                                                                                            </span>
                                                                                        </div>
                                                                                    </div>
                                                                                )
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>

                                                    {totalPages > 1 && (
                                                        <div className="quiz-results-pagination">
                                                            <span>
                                                                Showing {startIndex + 1}–
                                                                {Math.min(
                                                                    startIndex + STUDENTS_PER_PAGE,
                                                                    filteredStudentGroups.length
                                                                )}{" "}
                                                                of {filteredStudentGroups.length} students
                                                            </span>

                                                            <div className="quiz-pagination-controls">
                                                                <button
                                                                    type="button"
                                                                    className="quiz-secondary-btn"
                                                                    disabled={currentPage === 1}
                                                                    onClick={() =>
                                                                        handleResultPage(
                                                                            quiz._id,
                                                                            currentPage - 1
                                                                        )
                                                                    }
                                                                >
                                                                    Previous
                                                                </button>

                                                                <span>
                                                                    Page {currentPage} of {totalPages}
                                                                </span>

                                                                <button
                                                                    type="button"
                                                                    className="quiz-secondary-btn"
                                                                    disabled={currentPage === totalPages}
                                                                    onClick={() =>
                                                                        handleResultPage(
                                                                            quiz._id,
                                                                            currentPage + 1
                                                                        )
                                                                    }
                                                                >
                                                                    Next
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Quizzes;
