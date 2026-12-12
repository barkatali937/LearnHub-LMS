
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Dashboard({ role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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

  if (!data) {
    return <p>Dashboard not found.</p>;
  }

  return (
    <main className="dashboard-page">
      <nav className="navbar">
        <a className="brand" href="/">LearnHub<span>.</span></a>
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
            <p>Manage and access your {module.toLowerCase()} here.</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export default Dashboard;
