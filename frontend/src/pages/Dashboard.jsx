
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

  // Submission states
  const [answer, setAnswer] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");

  const dashboardData = {
    admin: {
      title: "Admin Dashboard",
      description: "Manage your institute and monitor platform activity.",
      modules: ["Manage Users", "Manage Teachers", "Manage Students", "Platform Overview"],
    },
    teacher: {
      title: "Teacher Dashboard",
      description: "Create learning tasks and review student submissions.",
      modules: ["My Domains", "Create Tasks", "Student Submissions", "Student Performance"],
    },
    student: {
      title: "Student Dashboard",
      description: "Explore IT skills, complete tasks and track your progress.",
      modules: ["Learning Domains", "My Tasks", "My Submissions", "My Progress"],
    },
  };

  const data = dashboardData[role];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Submit or Resubmit Task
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
    } catch (err) {
      setSubmissionMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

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
          throw new Error(
            taskResult.message || "Unable to load tasks."
          );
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
          throw new Error(
            domainResult.message || "Unable to load domains."
          );
        }

        setDomains(domainResult.domains || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [role, token]);

  if (!data) {
    return <p>Dashboard not found.</p>;
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesDomain =
      domainFilter === "all" ||
      task.domain?.name === domainFilter;

    const matchesLevel =
      levelFilter === "all" ||
      task.level === levelFilter;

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

  return (
    <main className="dashboard-page">
      <nav className="navbar">
        <a className="brand" href="/">
          LearnHub<span>.</span>
        </a>
        <button onClick={handleLogout}>Logout</button>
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
              {filteredTasks.map((task) => (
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

                      {/* Submission Form */}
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
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default Dashboard;
