
import { useEffect, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import Quizzes from "./pages/Quizzes.jsx";
import QuizAttempt from "./pages/QuizAttempt.jsx";
import API_BASE_URL from "./api.js";

function Home() {
  const [apiStatus, setApiStatus] = useState("Checking backend...");

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/health`)
      .then((res) => res.json())
      .then((data) => setApiStatus(`${data.service}: ${data.status}`))
      .catch(() => setApiStatus("Backend not connected"));
  }, []);

  return (
    <main className="home-page">
      <nav className="home-navbar">
        <Link to="/" className="home-brand">
          LearnHub<span>.</span>
        </Link>

        <div className="home-nav-links">
          <a href="#home">Home</a>
          <a href="#roles">Roles</a>
          <a href="#about">About</a>
        </div>

        <div className="home-nav-actions">
          <Link to="/login" className="home-login">Sign In</Link>
          <Link to="/register" className="home-nav-cta">
            Get Started <span>→</span>
          </Link>
        </div>
      </nav>

      <section className="home-hero" id="home">
        <div className="home-hero-content">
          <span className="home-eyebrow">
            <span className="eyebrow-dot"></span>
            SMARTER LEARNING EXPERIENCE
          </span>

          <h1>
            Learn, grow and
            <br />
            <span>achieve more.</span>
          </h1>

          <p>
            A connected workspace designed for your institute.
            Learn new skills, complete tasks and track your progress
            in one organized platform.
          </p>

          <div className="home-hero-actions">
            <Link to="/register" className="home-primary-btn">
              Get Started <span>→</span>
            </Link>
            <Link to="/login" className="home-outline-btn">
              Explore Platform
            </Link>
          </div>

          <div className="home-api-status">
            <span className="api-status-dot"></span>
            {apiStatus}
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="decor decor-one"></div>
          <div className="decor decor-two"></div>

          <div className="home-dashboard-preview">
            <div className="preview-header">
              <div className="preview-brand-icon">L</div>
              <div>
                <span>LEARNHUB LMS</span>
                <h3>Learning Overview</h3>
              </div>
              <div className="preview-menu">•••</div>
            </div>

            <div className="preview-banner">
              <span>YOUR JOURNEY STARTS HERE</span>
              <h2>
                Build your skills.
                <br />
                Shape your future.
              </h2>
              <div className="banner-decoration">✦</div>
            </div>

            <div className="preview-features">
              <div className="preview-feature">
                <div className="preview-feature-icon feature-blue">📚</div>
                <div>
                  <strong>Learn</strong>
                  <small>Access tasks</small>
                </div>
                <span className="feature-arrow">↗</span>
              </div>

              <div className="preview-feature">
                <div className="preview-feature-icon feature-purple">📝</div>
                <div>
                  <strong>Submit</strong>
                  <small>Share your work</small>
                </div>
                <span className="feature-arrow">↗</span>
              </div>

              <div className="preview-feature">
                <div className="preview-feature-icon feature-green">📈</div>
                <div>
                  <strong>Progress</strong>
                  <small>Track growth</small>
                </div>
                <span className="feature-arrow">↗</span>
              </div>
            </div>
          </div>

          <div className="home-floating-note">
            <span>✦</span> Keep learning, keep growing
          </div>

          <div className="home-decor-icon decor-cap">🎓</div>
          <div className="home-decor-icon decor-book">📖</div>
          <div className="home-decor-icon decor-gear">⚙️</div>
        </div>
      </section>

      <section className="home-roles" id="roles">
        <div className="home-section-heading">
          <span>ONE PLATFORM, THREE ROLES</span>
          <h2>Everything you need to learn and manage</h2>
        </div>

        <div className="home-role-grid">
          <article className="home-role-card">
            <span className="role-number">01</span>
            <div className="role-icon student-role">🎓</div>
            <h3>Student</h3>
            <p>
              Access learning tasks, submit your work and monitor your progress.
            </p>
          </article>

          <article className="home-role-card">
            <span className="role-number">02</span>
            <div className="role-icon teacher-role">👨‍🏫</div>
            <h3>Teacher</h3>
            <p>
              Create tasks, review submissions and guide students throughout learning.
            </p>
          </article>

          <article className="home-role-card">
            <span className="role-number">03</span>
            <div className="role-icon admin-role">⚙️</div>
            <h3>Admin</h3>
            <p>
              Manage users, domains and the learning activities of your institute.
            </p>
          </article>
        </div>
      </section>

      <footer className="home-footer" id="about">
        <Link to="/" className="home-brand">
          LearnHub<span>.</span>
        </Link>
        <p>Learning made organized and accessible.</p>
      </footer>
    </main>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<Dashboard role="admin" />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
            <Route path="/teacher" element={<Dashboard role="teacher" />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/student" element={<Dashboard role="student" />} />
          </Route>

          <Route
            element={
              <ProtectedRoute
                allowedRoles={["admin", "teacher", "student"]}
              />
            }
          >
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Quiz Module - All Roles */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={["admin", "teacher", "student"]}
              />
            }
          >
            <Route path="/quizzes" element={<Quizzes />} />
          </Route>

          {/* Student Quiz Attempt */}
          <Route
            element={<ProtectedRoute allowedRoles={["student"]} />}
          >
            <Route
              path="/quiz/:id/attempt"
              element={<QuizAttempt />}
            />
          </Route>

          <Route path="*" element={<h1>404 - Page Not Found</h1>} />
        </Routes>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;

