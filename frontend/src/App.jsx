
import { useEffect, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";

function Home() {
  const [apiStatus, setApiStatus] = useState("Checking backend...");

  useEffect(() => {
    fetch("http://localhost:5000/api/health")
      .then((response) => {
        if (!response.ok) throw new Error("Backend response was not OK");
        return response.json();
      })
      .then((data) => setApiStatus(`${data.service}: ${data.status}`))
      .catch(() =>
        setApiStatus("Backend not connected. Start the backend server.")
      );
  }, []);

  return (
    <main className="page">
      <nav className="navbar">
        <Link className="brand" to="/">LearnHub<span>.</span></Link>
        <div>
          <span className="nav-label">Learning Management System</span>
          <Link to="/login" className="login-link">Sign In</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="eyebrow">YOUR LEARNING SPACE</div>
        <h1>Learn without<br /><span>limits.</span></h1>
        <p>
          A single platform for students, teachers, and administrators
          to manage courses, learning materials, assignments, and quizzes.
        </p>
        <div className="status">
          <span className={`status-dot ${apiStatus.includes("OK") ? "online" : ""}`} />
          {apiStatus}
        </div>
        <Link to="/register" className="register-link">Get Started</Link>
      </section>

      <section className="modules">
        <article className="module-card">
          <div className="module-icon">🎓</div>
          <h2>Student</h2>
          <p>Explore courses, access learning materials, submit assignments, and track progress.</p>
        </article>

        <article className="module-card">
          <div className="module-icon">📚</div>
          <h2>Teacher</h2>
          <p>Create courses, share resources, prepare quizzes, and review student work.</p>
        </article>

        <article className="module-card">
          <div className="module-icon">⚙️</div>
          <h2>Admin</h2>
          <p>Manage users, organize courses, and monitor platform activity.</p>
        </article>
      </section>

      <footer>LearnHub LMS · OJT Project</footer>
    </main>
  );
}

function App() {
  return (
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

      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  );
}

export default App;
