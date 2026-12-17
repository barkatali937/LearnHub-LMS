
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Dashboard({ role }) {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [domainFilter, setDomainFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [selectedTask, setSelectedTask] = useState(null);

  // Student Submission States
  const [answer, setAnswer] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");

  // Teacher Review States
  const [submissions, setSubmissions] = useState([]);
  const [submissionStatusFilter, setSubmissionStatusFilter] = useState("all");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewing, setReviewing] = useState(false);

  const dashboardData = {
    admin: {
      title: "Admin Dashboard",
      description: "Manage your institute and monitor platform activity.",
      modules: [
        "Manage Users",
        "Manage Teachers",
        "Manage Students",
        "Platform Overview",
      ],
    },
    teacher: {
      title: "Teacher Dashboard",
      description: "Create learning tasks and review student submissions.",
      modules: [
        "My Domains",
        "Create Tasks",
        "Student Submissions",
        "Student Performance",
      ],
    },
    student: {
      title: "Student Dashboard",
      description: "Explore IT skills, complete tasks and track your progress.",
      modules: [
        "Learning Domains",
        "My Tasks",
        "My Submissions",
        "My Progress",
      ],
    },
  };

  const data = dashboardData[role];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Student: Submit or Resubmit Task
  const handleSubmission = async (taskId) => {
    if (!answer.trim() && !selectedFile) {
      setSubmissionMessage("Please enter an answer or select a file.");
      return;
    }

    const formData = new FormData();
    formData.append("taskId", taskId);

    if (answer.trim()) {
      formData.append("answer", answer);
    }

    if (selectedFile) {
      formData.append("file", selectedFile);
    }

    setSubmitting(true);
    setSubmissionMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/submissions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Submission failed.");
      }

      setSubmissionMessage(result.message);
      setAnswer("");
      setSelectedFile(null);

      await fetchStudentSubmissions();
    } catch (err) {
      setSubmissionMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Student: Fetch Own Submissions
  const fetchStudentSubmissions = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/submissions",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load your submissions."
        );
      }

      setSubmissions(result.submissions || []);
    } catch (err) {
      console.error("Student submissions error:", err);
    }
  };

  // Student: Fetch Tasks and Domains
  useEffect(() => {
    if (role !== "student" || !token) return;

    const fetchStudentData = async () => {
      setLoading(true);
      setError("");

      try {
        const taskResponse = await fetch(
          "http://localhost:5000/api/tasks",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const taskResult = await taskResponse.json();

        if (!taskResponse.ok) {
          throw new Error(taskResult.message || "Unable to load tasks.");
        }

        setTasks(taskResult.tasks || []);

        const domainResponse = await fetch(
          "http://localhost:5000/api/domains",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const domainResult = await domainResponse.json();

        if (!domainResponse.ok) {
          throw new Error(domainResult.message || "Unable to load domains.");
        }

        setDomains(domainResult.domains || []);

        await fetchStudentSubmissions();
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [role, token]);

  // Teacher/Admin: Fetch Student Submissions
  useEffect(() => {
    if ((role !== "teacher" && role !== "admin") || !token) return;

    const fetchSubmissions = async () => {
      setReviewLoading(true);
      setReviewError("");

      try {
        const response = await fetch(
          "http://localhost:5000/api/submissions",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to load submissions.");
        }

        setSubmissions(result.submissions || []);
      } catch (err) {
        setReviewError(err.message || "Something went wrong.");
      } finally {
        setReviewLoading(false);
      }
    };

    fetchSubmissions();
  }, [role, token]);

  // Teacher/Admin: Open Review Form
  const openReview = (submission) => {
    setSelectedSubmission(submission);

    setMarks(
      submission.marks !== null && submission.marks !== undefined
        ? String(submission.marks)
        : ""
    );

    setFeedback(submission.feedback || "");
    setReviewMessage("");
  };

  // Teacher/Admin: Save Review
  const handleReview = async () => {
    if (!selectedSubmission) return;

    if (marks === "" || !feedback.trim()) {
      setReviewMessage("Please enter marks and feedback.");
      return;
    }

    const marksValue = Number(marks);

    if (
      !Number.isInteger(marksValue) ||
      marksValue < 0 ||
      marksValue > 100
    ) {
      setReviewMessage("Marks must be a whole number between 0 and 100.");
      return;
    }

    setReviewing(true);
    setReviewMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/submissions/${selectedSubmission._id}/review`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            marks: marksValue,
            feedback: feedback.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to review submission.");
      }

      const updatedSubmission = {
        ...selectedSubmission,
        marks: marksValue,
        feedback: feedback.trim(),
        status: "reviewed",
      };

      setSubmissions((previous) =>
        previous.map((submission) =>
          submission._id === selectedSubmission._id
            ? updatedSubmission
            : submission
        )
      );

      setSelectedSubmission(updatedSubmission);
      setReviewMessage(result.message || "Submission reviewed successfully.");
    } catch (err) {
      setReviewMessage(err.message || "Something went wrong.");
    } finally {
      setReviewing(false);
    }
  };

  if (!data) {
    return <p>Dashboard not found.</p>;
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesDomain =
      domainFilter === "all" || task.domain?.name === domainFilter;

    const matchesLevel =
      levelFilter === "all" || task.level === levelFilter;

    return matchesDomain && matchesLevel;
  });

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Teacher/Admin submission status filter
  const filteredSubmissions = submissions.filter((submission) => {
    if (submissionStatusFilter === "all") return true;
    if (submissionStatusFilter === "pending") return submission.status !== "reviewed";
    if (submissionStatusFilter === "reviewed") return submission.status === "reviewed";
    return true;
  });

  // Keep two independent columns for submissions
  const submissionColumns = [
    filteredSubmissions.filter((_, index) => index % 2 === 0),
    filteredSubmissions.filter((_, index) => index % 2 === 1),
  ];

  // Student Progress Calculations
  const submittedTaskIds = new Set(
    submissions.map((submission) =>
      submission.task?._id || submission.task
    )
  );

  const completedTasks = tasks.filter((task) =>
    submittedTaskIds.has(task._id)
  ).length;

  const pendingTasks = Math.max(tasks.length - completedTasks, 0);

  const reviewedSubmissions = submissions.filter(
    (submission) =>
      submission.status === "reviewed" &&
      submission.marks !== null &&
      submission.marks !== undefined
  );

  const reviewedTasks = reviewedSubmissions.length;

  const averageMarks =
    reviewedTasks > 0
      ? Math.round(
          reviewedSubmissions.reduce(
            (total, submission) => total + Number(submission.marks),
            0
          ) / reviewedTasks
        )
      : 0;

  const levelProgress = ["beginner", "intermediate", "advanced"].map(
    (level) => {
      const levelTasks = tasks.filter((task) => task.level === level);
      const submitted = levelTasks.filter((task) =>
        submittedTaskIds.has(task._id)
      ).length;

      return {
        level,
        total: levelTasks.length,
        submitted,
      };
    }
  );

  // Teacher: Student-wise Performance
  const studentPerformance = Object.values(
    submissions.reduce((result, submission) => {
      const studentId =
        submission.student?._id || submission.student;

      if (!studentId) return result;

      if (!result[studentId]) {
        result[studentId] = {
          id: studentId,
          name: submission.student?.name || "Unknown Student",
          email: submission.student?.email || "",
          totalSubmitted: 0,
          reviewed: 0,
          marks: [],
        };
      }

      result[studentId].totalSubmitted += 1;

      if (
        submission.status === "reviewed" &&
        submission.marks !== null &&
        submission.marks !== undefined
      ) {
        result[studentId].reviewed += 1;
        result[studentId].marks.push(Number(submission.marks));
      }

      return result;
    }, {})
  ).map((student) => ({
    ...student,
    average:
      student.marks.length > 0
        ? Math.round(
            student.marks.reduce((total, mark) => total + mark, 0) /
              student.marks.length
          )
        : null,
  }));

  return (
    <main className="dashboard-page">
      
<nav className="navbar">
  <a className="brand" href="/">
    LearnHub<span>.</span>
  </a>

  <div className="dashboard-nav-actions">
    <button
      className="profile-user-button"
      onClick={() => navigate("/profile")}
    >
      <div className="navbar-avatar">
        {user?.profileImage ? (
          <img
            src={`http://localhost:5000${user.profileImage}`}
            alt="Profile"
          />
        ) : (
          <span>{user?.name?.charAt(0)?.toUpperCase() || "U"}</span>
        )}
      </div>

      <div className="navbar-user-info">
        <strong>{user?.name || "User"}</strong>
        <small>{role}</small>
      </div>
    </button>

    <button
      className="profile-nav-button"
      onClick={() => navigate("/profile")}
    >
      My Profile
    </button>

    <button onClick={handleLogout}>Logout</button>
  </div>
</nav>


      <section className="dashboard-welcome">
        <p>Welcome, {user?.name}</p>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
      </section>

      <section className="dashboard-modules">
        {data.modules.map((module) => (
          <article className="module-card" key={module}>
            <h2>{module}</h2>
            <p>
              Manage and access your {module.toLowerCase()} here.
            </p>
          </article>
        ))}
      </section>

      {/* Teacher Student Performance */}
      {role === "teacher" && (
        <section className="student-tasks">
          <div className="tasks-heading">
            <div>
              <span className="eyebrow">PERFORMANCE TRACKING</span>
              <h2>Student Performance</h2>
              <p>Monitor student submissions and reviewed marks.</p>
            </div>

            <span className="task-count">
              {studentPerformance.length} Students
            </span>
          </div>

          {studentPerformance.length === 0 ? (
            <div className="task-empty">
              <h3>No student performance available</h3>
              <p>Student performance will appear after submissions.</p>
            </div>
          ) : (
            <div className="task-grid">
              {studentPerformance.map((student) => (
                <article className="task-card" key={student.id}>
                  <h3>{student.name}</h3>
                  {student.email && <p>{student.email}</p>}

                  <div className="task-meta">
                    <span>Submitted Tasks</span>
                    <strong>{student.totalSubmitted}</strong>
                  </div>

                  <div className="task-meta">
                    <span>Reviewed Tasks</span>
                    <strong>{student.reviewed}</strong>
                  </div>

                  <div className="task-meta">
                    <span>Average Marks</span>
                    <strong>
                      {student.average !== null
                        ? `${student.average}/100`
                        : "Not reviewed"}
                    </strong>
                  </div>

                  <div className="mini-progress-wrap">
                    <div
                      className="circular-progress circular-progress-small"
                      style={{
                        "--progress-value": `${student.totalSubmitted > 0 ? (student.reviewed / student.totalSubmitted) * 100 : 0}%`,
                      }}
                      role="img"
                      aria-label={`${student.reviewed} of ${student.totalSubmitted} submissions reviewed`}
                    >
                      <span>{student.totalSubmitted > 0 ? Math.round((student.reviewed / student.totalSubmitted) * 100) : 0}%</span>
                    </div>
                    <span>Reviews completed</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Teacher/Admin Submission Review */}
      {(role === "teacher" || role === "admin") && (
        <section className="student-tasks">
          <div className="tasks-heading">
            <div>
              <span className="eyebrow">SUBMISSION MANAGEMENT</span>
              <h2>Student Submissions</h2>
              <p>Review student work, assign marks and provide feedback.</p>
            </div>

            <div className="submission-toolbar">
              <span className="task-count">
                {filteredSubmissions.length} of {submissions.length} Submissions
              </span>
              <select
                className="submission-status-filter"
                value={submissionStatusFilter}
                onChange={(e) => setSubmissionStatusFilter(e.target.value)}
                aria-label="Filter submissions by review status"
              >
                <option value="all">All Submissions</option>
                <option value="pending">Pending Review</option>
                <option value="reviewed">Reviewed</option>
              </select>
            </div>
          </div>

          {reviewLoading && (
            <p className="task-message">Loading submissions...</p>
          )}

          {reviewError && (
            <p className="task-error">{reviewError}</p>
          )}

          {!reviewLoading && !reviewError && submissions.length === 0 && (
            <div className="task-empty">
              <h3>No submissions available</h3>
              <p>Student submissions will appear here.</p>
            </div>
          )}

          {!reviewLoading && submissions.length > 0 && (
            <div className="submission-columns">
              {submissionColumns.map((column, columnIndex) => (
                <div className="submission-column" key={columnIndex}>
                  {column.map((submission) => (
                    <article
                      className="task-card submission-card"
                      key={submission._id}
                    >
                      <div className="task-card-top">
                        <span className={`task-level ${submission.status}`}>
                          {submission.status || "pending"}
                        </span>

                        <span className="task-domain">
                          {submission.task?.level || "Task"}
                        </span>
                      </div>

                      <h3>
                        {submission.task?.title || "Untitled Task"}
                      </h3>

                      <p>
                        <strong>Student:</strong>{" "}
                        {submission.student?.name || "Unknown"}
                      </p>

                      <p>
                        <strong>Email:</strong>{" "}
                        {submission.student?.email || "Not available"}
                      </p>

                      <p>
                        <strong>Submitted:</strong>{" "}
                        {formatDate(submission.createdAt)}
                      </p>

                      {submission.answer && (
                        <div className="task-detail-panel">
                          <h4>Student Answer</h4>
                          <p>{submission.answer}</p>
                        </div>
                      )}

                      {submission.file && (
                        <p>
                          <strong>Uploaded File:</strong>{" "}
                          {submission.file.split(/[\\/]/).pop()}
                        </p>
                      )}

                      {submission.status === "reviewed" && (
                        <p>
                          <strong>Marks:</strong> {submission.marks}/100
                        </p>
                      )}

                      <button
                        className="task-details-button"
                        onClick={() => {
                          if (selectedSubmission?._id === submission._id) {
                            setSelectedSubmission(null);
                            setReviewMessage("");
                          } else {
                            openReview(submission);
                          }
                        }}
                      >
                        {selectedSubmission?._id === submission._id
                          ? "Close Review"
                          : submission.status === "reviewed"
                            ? "Update Review"
                            : "Review Submission"}
                      </button>

                      {selectedSubmission?._id === submission._id && (
                        <div className="submission-form">
                          <h4>Review Student Work</h4>

                          <label>Marks (0–100)</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="1"
                            placeholder="Enter marks"
                            value={marks}
                            onChange={(e) => setMarks(e.target.value)}
                          />

                          <label>Feedback</label>
                          <textarea
                            rows="4"
                            placeholder="Write feedback for the student..."
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                          />

                          <button
                            className="task-details-button"
                            onClick={handleReview}
                            disabled={reviewing}
                          >
                            {reviewing ? "Saving Review..." : "Save Review"}
                          </button>

                          {reviewMessage && (
                            <p className="submission-message">
                              {reviewMessage}
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Student My Progress */}
      {role === "student" && (
        <section className="student-tasks">
          <div className="tasks-heading">
            <div>
              <span className="eyebrow">MY LEARNING</span>
              <h2>My Progress</h2>
              <p>Track your learning and task performance.</p>
            </div>
          </div>

          <div className="progress-overview-card task-card">
            <div>
              <span className="eyebrow">TASK COMPLETION</span>
              <h3>Overall Progress</h3>
              <p>Submitted tasks compared with all assigned tasks.</p>
            </div>
            <div
              className="circular-progress"
              style={{
                "--progress-value": `${tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0}%`,
              }}
              role="img"
              aria-label={`${completedTasks} of ${tasks.length} tasks submitted`}
            >
              <span>{tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0}%</span>
            </div>
          </div>

          <div className="task-grid">
            <article className="task-card">
              <h3>Total Tasks</h3>
              <h2>{tasks.length}</h2>
            </article>

            <article className="task-card">
              <h3>Submitted Tasks</h3>
              <h2>{completedTasks}</h2>
            </article>

            <article className="task-card">
              <h3>Pending Tasks</h3>
              <h2>{pendingTasks}</h2>
            </article>

            <article className="task-card">
              <h3>Reviewed Tasks</h3>
              <h2>{reviewedTasks}</h2>
            </article>

            <article className="task-card">
              <h3>Average Marks</h3>
              <h2>
                {reviewedTasks > 0 ? `${averageMarks}/100` : "Not available"}
              </h2>
            </article>
          </div>

          <div className="task-card">
            <h3>Level-wise Progress</h3>

            {levelProgress.map((item) => (
              <div className="task-meta" key={item.level}>
                <strong>
                  {item.level.charAt(0).toUpperCase() + item.level.slice(1)}
                </strong>
                <span>
                  {item.submitted}/{item.total} submitted
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Student Task Listing and Submission */}
      {role === "student" && (
        <section className="student-tasks">
          <div className="tasks-heading">
            <div>
              <span className="eyebrow">LEARNING CENTER</span>
              <h2>Available Tasks</h2>
              <p>Choose a task and improve your IT skills.</p>
            </div>

            <span className="task-count">
              {filteredTasks.length} Tasks
            </span>
          </div>

          <div className="task-filters">
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
            >
              <option value="all">All Domains</option>

              {domains.map((domain) => (
                <option key={domain._id} value={domain.name}>
                  {domain.name}
                </option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
            >
              <option value="all">All Difficulty Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {loading && (
            <p className="task-message">Loading tasks...</p>
          )}

          {error && (
            <p className="task-error">{error}</p>
          )}

          {!loading && !error && filteredTasks.length === 0 && (
            <div className="task-empty">
              <h3>No tasks available</h3>
              <p>
                There are no tasks matching your selected filters.
              </p>
            </div>
          )}

          {!loading && !error && filteredTasks.length > 0 && (
            <div className="task-grid">
              {filteredTasks.map((task) => {
                const taskSubmission = submissions.find(
                  (submission) =>
                    submission.task?._id === task._id ||
                    submission.task === task._id
                );

                return (
                  <article className="task-card" key={task._id}>
                    <div className="task-card-top">
                      <span className={`task-level ${task.level}`}>
                        {task.level}
                      </span>

                      <span className="task-domain">
                        {task.domain?.name || "General"}
                      </span>
                    </div>

                    <h3>{task.title}</h3>

                    <p className="task-description">
                      {task.description}
                    </p>

                    <div className="task-meta">
                      <span>
                        Teacher: {task.teacher?.name || "Not specified"}
                      </span>

                      <span>
                        Deadline: {formatDate(task.deadline)}
                      </span>
                    </div>

                    {/* Student Submission Review Display */}
                    {taskSubmission && (
                      <div className="task-detail-panel">
                        <h4>Your Submission</h4>

                        <p>
                          <strong>Status:</strong>{" "}
                          <span
                            className={`task-level ${taskSubmission.status}`}
                          >
                            {taskSubmission.status === "reviewed"
                              ? "Reviewed"
                              : "Pending Review"}
                          </span>
                        </p>

                        {taskSubmission.status === "reviewed" ? (
                          <>
                            <p>
                              <strong>Marks:</strong>{" "}
                              {taskSubmission.marks}/100
                            </p>

                            <p>
                              <strong>Teacher Feedback:</strong>
                            </p>

                            <p>
                              {taskSubmission.feedback ||
                                "No feedback provided."}
                            </p>
                          </>
                        ) : (
                          <p>
                            Your submission is waiting for teacher review.
                          </p>
                        )}
                      </div>
                    )}

                    <button
                      className="task-details-button"
                      onClick={() => {
                        setSelectedTask(
                          selectedTask?._id === task._id ? null : task
                        );
                        setAnswer("");
                        setSelectedFile(null);
                        setSubmissionMessage("");
                      }}
                    >
                      {selectedTask?._id === task._id
                        ? "Hide Details"
                        : "View Details"}
                    </button>

                    {selectedTask?._id === task._id && (
                      <div className="task-detail-panel">
                        <h4>Task Details</h4>

                        <p>{task.description}</p>

                        <p>
                          <strong>Domain:</strong>{" "}
                          {task.domain?.name || "General"}
                        </p>

                        <p>
                          <strong>Difficulty:</strong> {task.level}
                        </p>

                        <p>
                          <strong>Deadline:</strong>{" "}
                          {formatDate(task.deadline)}
                        </p>

                        <p>
                          <strong>Teacher:</strong>{" "}
                          {task.teacher?.name || "Not specified"}
                        </p>

                        <div className="submission-form">
                          <h4>Submit Your Task</h4>

                          <textarea
                            placeholder="Write your answer here..."
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            rows="5"
                          />

                          <label>Upload Code / Project File</label>

                          <input
                            key={selectedFile ? selectedFile.name : "empty"}
                            type="file"
                            accept=".pdf,.docx,.txt,.zip,.js,.jsx,.html,.css,.py,.java,.cpp,.c,.sql"
                            onChange={(e) =>
                              setSelectedFile(e.target.files[0] || null)
                            }
                          />

                          <button
                            className="task-details-button"
                            onClick={() => handleSubmission(task._id)}
                            disabled={submitting}
                          >
                            {submitting ? "Submitting..." : "Submit Task"}
                          </button>

                          {submissionMessage && (
                            <p className="submission-message">
                              {submissionMessage}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default Dashboard;
