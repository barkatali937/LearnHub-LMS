
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import API_BASE_URL from "../api.js";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      login(data.user, data.token);

      if (data.user.role === "admin") {
        navigate("/admin");
      } else if (data.user.role === "teacher") {
        navigate("/teacher");
      } else {
        navigate("/student");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-showcase">
        <Link className="auth-logo" to="/">
          LearnHub<span>.</span>
        </Link>

        <div className="showcase-content">
          <span className="showcase-tag">LEARN. PRACTICE. GROW.</span>

          <h1>
            Your learning journey
            <br />
            starts <span>here.</span>
          </h1>

          <p>
            A smarter space to learn new skills, complete tasks,
            track progress and achieve your goals.
          </p>

          <div className="showcase-divider" />

          <div className="showcase-footer">
            <span>01</span>
            <div>
              <strong>One platform.</strong>
              <small>Learning, tasks and progress in one place.</small>
            </div>
          </div>
        </div>

        <div className="showcase-bottom">
          <span>LEARNHUB LMS</span>
          <span>YOUR SPACE TO GROW</span>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-mobile-logo">
            <Link to="/">LearnHub<span>.</span></Link>
          </div>

          <span className="form-eyebrow">WELCOME BACK</span>
          <h2>Sign in to LearnHub</h2>
          <p className="form-description">
            Enter your account details to continue.
          </p>

          <form className="modern-auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            {error && <p className="modern-auth-error">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="auth-bottom-text">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>

          <Link to="/" className="auth-back-link">
            ← Back to Home
          </Link>

          <div className="auth-legal">
            LEARNHUB LMS <span>•</span> LEARNING MANAGEMENT SYSTEM
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
