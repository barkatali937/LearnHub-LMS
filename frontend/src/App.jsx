import { useEffect, useState } from "react";

function App() {
  const [apiStatus, setApiStatus] = useState("Checking backend...");

  useEffect(() => {
    fetch("http://localhost:5000/api/health")
      .then((response) => {
        if (!response.ok) throw new Error("Backend response was not OK");
        return response.json();
      })
      .then((data) => setApiStatus(`${data.service}: ${data.status}`))
      .catch(() => setApiStatus("Backend not connected. Start the backend server."));
  }, []);

  return (
    <main className="page">
      <nav className="navbar">
        <a className="brand" href="/">LearnHub<span>.</span></a>
        <span className="nav-label">Learning Management System</span>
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

      <footer>LearnHub LMS · OJT Project Starter</footer>
    </main>
  );
}

export default App;
