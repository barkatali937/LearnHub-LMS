
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Quiz.css";
import API_BASE_URL from "../api.js";

const API = API_BASE_URL;

function QuizAttempt() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [expiresAt, setExpiresAt] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submittedRef = useRef(false);

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // Load Quiz
  const loadQuiz = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/api/quizzes/${id}/start`, {
        method: "POST",
        headers,
      });

      const data = await response.json();

      // Handle an already expired and automatically submitted attempt.
      if (!response.ok && data.result) {
        const quizResponse = await fetch(`${API}/api/quizzes/${id}`, {
          headers,
        });

        const quizData = await quizResponse.json();

        if (quizResponse.ok && quizData.quiz) {
          setQuiz(quizData.quiz);
        } else {
          setQuiz({
            title: data.result.quizTitle || "Quiz",
            domain: "General",
            difficulty: "General",
            createdBy: null,
          });
        }

        setResult(data.result);
        submittedRef.current = true;
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to start this quiz.");
      }

      const quizData = data.quiz || data.data?.quiz || data;
      const attemptData = data.attempt || data.data?.attempt || data;

      if (!Array.isArray(quizData.questions)) {
        throw new Error("Quiz questions could not be loaded.");
      }

      const expiry = attemptData.expiresAt || data.expiresAt;

      if (!expiry) {
        throw new Error("Quiz timer information is missing.");
      }

      setQuiz(quizData);
      setExpiresAt(new Date(expiry).getTime());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    loadQuiz();
  }, [loadQuiz]);

  // Submit Quiz
  const handleSubmit = useCallback(async () => {
    if (submittedRef.current || submitting || !quiz) return;

    submittedRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const answerList = Object.entries(answers).map(
        ([questionIndex, selectedOption]) => ({
          questionIndex: Number(questionIndex),
          selectedOption: Number(selectedOption),
        })
      );

      const response = await fetch(`${API}/api/quizzes/${id}/submit`, {
        method: "POST",
        headers,
        body: JSON.stringify({ answers: answerList }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit your quiz.");
      }

      const submittedResult = data.result || data.data?.result || data;

      setResult(submittedResult);
    } catch (err) {
      submittedRef.current = false;
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }, [answers, id, quiz, submitting, token]);

  // Quiz Timer
  useEffect(() => {
    if (!expiresAt || result || loading) return;

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.ceil((expiresAt - Date.now()) / 1000)
      );

      setTimeLeft(remaining);

      if (remaining <= 0) {
        handleSubmit();
      }
    };

    updateTimer();

    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [expiresAt, result, loading, handleSubmit]);

  // Select Answer
  const selectAnswer = (questionIndex, optionIndex) => {
    if (result || submitting || timeLeft === 0) return;

    setAnswers((current) => ({
      ...current,
      [questionIndex]: optionIndex,
    }));
  };

  // Format Timer
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <main className="quiz-page quiz-attempt-page">
        <div className="qa-loading">
          <div className="qa-loader" />
          <p>Preparing your assessment...</p>
        </div>
      </main>
    );
  }

  if (error && !quiz) {
    return (
      <main className="quiz-page quiz-attempt-page">
        <div className="qa-error-page">
          <h2>Unable to start quiz</h2>
          <p>{error}</p>
          <button
            className="quiz-secondary-btn"
            onClick={() => navigate("/quizzes")}
          >
            Back to Quizzes
          </button>
        </div>
      </main>
    );
  }

  if (!quiz) return null;

  const questions = quiz.questions || [];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).length;

  const progress =
    totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  const domainName =
    typeof quiz.domain === "object"
      ? quiz.domain?.name || quiz.domain?.title || "General"
      : quiz.domainName || quiz.domain || "General";

  const teacherName =
    typeof quiz.createdBy === "object"
      ? quiz.createdBy?.name || quiz.createdBy?.fullName || "Instructor"
      : quiz.teacherName || quiz.createdByName || "Instructor";

  // Backend finalizeQuizAttempt returns review inside result.answers.
  const reviewAnswers = Array.isArray(result?.answers)
    ? result.answers
    : Array.isArray(result?.answerReview)
      ? result.answerReview
      : Array.isArray(result?.answersReview)
        ? result.answersReview
        : Array.isArray(result?.review)
          ? result.review
          : [];

  const obtainedMarks = result?.obtainedMarks ?? 0;
  const totalMarks = result?.totalMarks ?? 0;

  const percentage =
    result?.percentage ??
    (totalMarks > 0
      ? Math.round((obtainedMarks / totalMarks) * 100)
      : 0);

  const current = questions[currentQuestion];

  const goToQuestion = (index) => {
    if (index >= 0 && index < totalQuestions) {
      setCurrentQuestion(index);
    }
  };

  return (
    <main className="quiz-page quiz-attempt-page qa-page">
      {!result ? (
        <>
          <header className="qa-topbar">
            <div className="qa-brand">
              <div className="qa-brand-icon">Q</div>
              <div>
                <span>LEARNHUB ASSESSMENT</span>
                <strong>Online Examination</strong>
              </div>
            </div>

            <div className="qa-topbar-right">
              <div className="qa-timer-box">
                <span>TIME REMAINING</span>
                <strong
                  className={
                    timeLeft !== null && timeLeft <= 60 ? "urgent" : ""
                  }
                >
                  {timeLeft === null ? "--:--" : formatTime(timeLeft)}
                </strong>
              </div>

              <button
                className="qa-exit-button"
                onClick={() => {
                  const confirmed = window.confirm(
                    "Are you sure you want to leave this quiz?"
                  );

                  if (confirmed) navigate("/student");
                }}
              >
                Exit Quiz
              </button>
            </div>
          </header>

          <section className="qa-quiz-heading">
            <div className="qa-heading-main">
              <span className="qa-eyebrow">QUIZ ASSESSMENT</span>
              <h1>{quiz.title}</h1>

              {quiz.description && <p>{quiz.description}</p>}

              <div className="qa-meta">
                <span>
                  <small>DOMAIN</small>
                  <strong>{domainName}</strong>
                </span>

                <span>
                  <small>CREATED BY</small>
                  <strong>{teacherName}</strong>
                </span>

                <span>
                  <small>DIFFICULTY</small>
                  <strong>{quiz.difficulty || "General"}</strong>
                </span>
              </div>
            </div>

            <div className="qa-heading-count">
              <strong>{totalQuestions}</strong>
              <span>Total Questions</span>
            </div>
          </section>

          {error && <div className="quiz-error">{error}</div>}

          <section className="qa-progress-card">
            <div className="qa-progress-top">
              <div>
                <strong>Assessment Progress</strong>
                <span>Keep going, you're doing well.</span>
              </div>

              <strong className="qa-progress-number">
                {answeredCount} / {totalQuestions} answered
              </strong>
            </div>

            <div className="qa-progress-track">
              <div
                className="qa-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </section>

          <div className="qa-workspace">
            <aside className="qa-sidebar">
              <div className="qa-sidebar-heading">
                <div>
                  <h3>Question Navigator</h3>
                  <p>Select a question to jump to it.</p>
                </div>
              </div>

              <div className="qa-question-grid">
                {questions.map((question, index) => {
                  const isAnswered = answers[index] !== undefined;
                  const isCurrent = currentQuestion === index;

                  return (
                    <button
                      type="button"
                      key={index}
                      className={`qa-question-number ${
                        isCurrent ? "active" : ""
                      } ${isAnswered ? "answered" : ""}`}
                      onClick={() => goToQuestion(index)}
                      disabled={submitting || timeLeft === 0}
                      title={`Question ${index + 1}`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>

              <div className="qa-legend">
                <span>
                  <i className="legend-current" /> Current
                </span>
                <span>
                  <i className="legend-answered" /> Answered
                </span>
                <span>
                  <i className="legend-unanswered" /> Unanswered
                </span>
              </div>

              <div className="qa-sidebar-summary">
                <div>
                  <span>Answered</span>
                  <strong>{answeredCount}</strong>
                </div>

                <div>
                  <span>Remaining</span>
                  <strong>{totalQuestions - answeredCount}</strong>
                </div>
              </div>
            </aside>

            <section className="qa-question-panel">
              {current && (
                <>
                  <div className="qa-question-panel-top">
                    <span className="qa-question-tag">
                      QUESTION {currentQuestion + 1} OF {totalQuestions}
                    </span>

                    <span className="qa-marks-tag">
                      {current.marks} Marks
                    </span>
                  </div>

                  <h2 className="qa-question-title">
                    {current.questionText}
                  </h2>

                  <p className="qa-select-hint">
                    Choose one correct answer from the options below.
                  </p>

                  <div className="qa-options-list">
                    {current.options.map((option, optionIndex) => {
                      const selected =
                        answers[currentQuestion] === optionIndex;

                      return (
                        <label
                          key={optionIndex}
                          className={`qa-option ${
                            selected ? "selected" : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question-${currentQuestion}`}
                            checked={selected}
                            onChange={() =>
                              selectAnswer(currentQuestion, optionIndex)
                            }
                            disabled={submitting || timeLeft === 0}
                          />

                          <span className="qa-option-letter">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>

                          <span className="qa-option-label">{option}</span>

                          <span className="qa-option-check">
                            {selected ? "✓" : ""}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="qa-question-navigation">
                    <button
                      type="button"
                      className="qa-nav-button"
                      onClick={() => goToQuestion(currentQuestion - 1)}
                      disabled={currentQuestion === 0}
                    >
                      ← Previous
                    </button>

                    <span>
                      {currentQuestion + 1} of {totalQuestions}
                    </span>

                    <button
                      type="button"
                      className="qa-nav-button qa-next-button"
                      onClick={() => goToQuestion(currentQuestion + 1)}
                      disabled={currentQuestion === totalQuestions - 1}
                    >
                      Next →
                    </button>
                  </div>
                </>
              )}
            </section>
          </div>

          <section className="qa-submit-panel">
            <div>
              <strong>Ready to submit?</strong>
              <p>
                You have answered {answeredCount} out of {totalQuestions}{" "}
                questions. Unanswered questions will not receive marks.
              </p>
            </div>

            <button
              className="qa-submit-button"
              disabled={submitting}
              onClick={() => {
                const confirmed = window.confirm(
                  "Are you sure you want to submit this quiz?"
                );

                if (confirmed) handleSubmit();
              }}
            >
              {submitting ? "Submitting..." : "Submit Assessment →"}
            </button>
          </section>
        </>
      ) : (
        <section className="qa-result-page">
          <div className="qa-result-header">
            <span className="qa-eyebrow">ASSESSMENT COMPLETED</span>
            <h1>Quiz Result</h1>
            <p>{quiz.title}</p>

            <div className="qa-result-meta">
              <span>{domainName}</span>
              <span>Created by {teacherName}</span>
            </div>
          </div>

          <div className="qa-score-card">
            <div className="qa-score-circle">
              <strong>{percentage}%</strong>
              <span>Score</span>
            </div>

            <div className="qa-score-details">
              <span>Your Final Score</span>

              <h2>
                {obtainedMarks} <small>/ {totalMarks} Marks</small>
              </h2>

              <p>
                {percentage >= 80
                  ? "Excellent work! Keep learning."
                  : percentage >= 50
                    ? "Good effort! Keep practising."
                    : "Keep learning and try to improve your score."}
              </p>
            </div>
          </div>

          {result.expired && (
            <div className="qa-expired-message">
              Your time expired. The quiz was submitted with your available
              answers.
            </div>
          )}

          <div className="qa-review-heading">
            <div>
              <span className="qa-eyebrow">DETAILED FEEDBACK</span>
              <h2>Answer Review</h2>
            </div>

            <span>{reviewAnswers.length} Questions</span>
          </div>

          {reviewAnswers.length > 0 ? (
            <div className="qa-review-list">
              {reviewAnswers.map((answer, index) => {
                const selectedOption = Number(answer.selectedOption);
                const correctAnswer = Number(answer.correctAnswer);

                const options = answer.options || [];

                const isAnswered =
                  Number.isInteger(selectedOption) &&
                  selectedOption >= 0 &&
                  selectedOption < options.length;

                return (
                  <article className="qa-review-card" key={index}>
                    <div className="qa-review-card-top">
                      <span>
                        QUESTION {answer.questionIndex + 1 || index + 1}
                      </span>

                      <strong
                        className={
                          answer.isCorrect ? "correct" : "incorrect"
                        }
                      >
                        {answer.isCorrect ? "✓ Correct" : "✕ Incorrect"}
                      </strong>
                    </div>

                    <h3>{answer.questionText || answer.question}</h3>

                    <div className="qa-review-answer">
                      <span>Your Answer</span>
                      <p>
                        {isAnswered
                          ? options[selectedOption]
                          : "Not answered"}
                      </p>
                    </div>

                    <div className="qa-review-answer correct-answer">
                      <span>Correct Answer</span>
                      <p>
                        {options[correctAnswer] ?? "Unavailable"}
                      </p>
                    </div>

                    <div className="qa-review-marks">
                      <span>Marks Obtained</span>
                      <strong>
                        {answer.obtainedMarks ?? 0} / {answer.marks ?? 0}
                      </strong>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="quiz-empty">
              Result review is not available in this response.
            </p>
          )}

          <button
            className="qa-submit-button qa-back-dashboard"
            onClick={() => navigate("/student")}
          >
            Back to Dashboard →
          </button>
        </section>
      )}
    </main>
  );
}

export default QuizAttempt;
