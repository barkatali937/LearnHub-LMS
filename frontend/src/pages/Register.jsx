
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../api.js";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSuccess("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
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
          <span className="showcase-tag">START SOMETHING NEW</span>

          <h1>
            Build skills.
            <br />
            Create your <span>future.</span>
          </h1>

          <p>
            Join your learning space, explore new subjects,
            complete practical tasks and keep track of your progress.
          </p>

          <div className="showcase-divider" />

          <div className="showcase-footer">
            <span>02</span>
            <div>
              <strong>Your next chapter.</strong>
              <small>Start learning and move forward every day.</small>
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

          <span className="form-eyebrow">CREATE YOUR ACCOUNT</span>
          <h2>Get started with LearnHub</h2>
          <p className="form-description">
            Fill in your details to create your student account.
          </p>

          <form className="modern-auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />
            </div>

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
                placeholder="Minimum 8 characters"
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>

            {error && <p className="modern-auth-error">{error}</p>}
            {success && <p className="modern-auth-success">{success}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="auth-bottom-text">
            Already have an account?
            <Link to="/login"> Sign In</Link>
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

export default Register;
