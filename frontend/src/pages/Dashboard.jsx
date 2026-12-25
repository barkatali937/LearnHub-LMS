import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import Quizzes from "./Quizzes.jsx";
import API_BASE_URL from "../api.js";

function Dashboard({ role }) {
  const { user, token, logout } = useAuth();
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const seenNotificationIds = useRef(new Set());
  const hasInitializedNotifications = useRef(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationActionId, setNotificationActionId] = useState(null);
  const [notificationDeleteId, setNotificationDeleteId] = useState(null);
  const [clearingNotifications, setClearingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const [tasks, setTasks] = useState([]);
  const [domains, setDomains] = useState([]);
  const [domainName, setDomainName] = useState("");
  const [domainDescription, setDomainDescription] = useState("");
  const [editingDomainId, setEditingDomainId] = useState(null);
  const [domainSaving, setDomainSaving] = useState(false);
  const [domainDeletingId, setDomainDeletingId] = useState(null);
  const [domainMessage, setDomainMessage] = useState("");
  const [domainError, setDomainError] = useState("");
  const [domainSearch, setDomainSearch] = useState("");
  const [historyClearedInSession, setHistoryClearedInSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [domainFilter, setDomainFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [selectedTask, setSelectedTask] = useState(null);

  const [answer, setAnswer] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");

  const [submissions, setSubmissions] = useState([]);
  const [submissionStatusFilter, setSubmissionStatusFilter] = useState("all");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [activeMenu, setActiveMenu] = useState("overview");
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [teacherSearch, setTeacherSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  const [teacherName, setTeacherName] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherPassword, setTeacherPassword] = useState("");
  const [creatingTeacher, setCreatingTeacher] = useState(false);
  const [teacherCreateMessage, setTeacherCreateMessage] = useState("");
  const [teacherCreateError, setTeacherCreateError] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [statusLoadingId, setStatusLoadingId] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskDomain, setTaskDomain] = useState("");
  const [taskLevel, setTaskLevel] = useState("beginner");
  const [taskDeadline, setTaskDeadline] = useState("");
  const [taskSaving, setTaskSaving] = useState(false);
  const [taskMessage, setTaskMessage] = useState("");
  const [taskError, setTaskError] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskDeletingId, setTaskDeletingId] = useState(null);
  const [teacherTaskSearch, setTeacherTaskSearch] = useState("");
  const [teacherTaskDomainFilter, setTeacherTaskDomainFilter] = useState("all");
  const [teacherTaskLevelFilter, setTeacherTaskLevelFilter] = useState("all");
  const [adminTaskSearch, setAdminTaskSearch] = useState("");
  const [adminTaskDomainFilter, setAdminTaskDomainFilter] = useState("all");
  const [adminTaskLevelFilter, setAdminTaskLevelFilter] = useState("all");
  const [selectedAdminTask, setSelectedAdminTask] = useState(null);
  const [adminTaskDeletingId, setAdminTaskDeletingId] = useState(null);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [quizAttemptsLoading, setQuizAttemptsLoading] = useState(false);
  const [quizAttemptsError, setQuizAttemptsError] = useState("");
  const [quizAttemptsForProgress, setQuizAttemptsForProgress] = useState([]);
  const [clearingHistory, setClearingHistory] = useState(false);
  const [studentBadges, setStudentBadges] = useState([]);
  const [badgesLoading, setBadgesLoading] = useState(false);
  const [badgesError, setBadgesError] = useState("");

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

  const currentUserId = user?._id || user?.id;

  const teacherTasks = tasks.filter((task) => {
    const taskTeacherId =
      typeof task.teacher === "object" && task.teacher !== null
        ? task.teacher._id || task.teacher.id
        : task.teacher;

    return (
      currentUserId &&
      taskTeacherId &&
      String(taskTeacherId) === String(currentUserId)
    );
  });
  const navigationItems = {
    admin: [
      { label: "Overview", icon: "▦", target: "overview" },
      { label: "Quizzes", icon: "📝", target: "quizzes" },
      { label: "Create Teacher", icon: "➕", target: "create-teacher" },
      { label: "Manage Users", icon: "👥", target: "manage-users" },
      { label: "Manage Teachers", icon: "👨‍🏫", target: "manage-teachers" },
      { label: "Manage Students", icon: "🎓", target: "manage-students" },
      { label: "Manage Domains", icon: "📂", target: "manage-domains" },
      { label: "Manage Tasks", icon: "📚", target: "manage-admin-tasks" },
      { label: "Submissions", icon: "▤", target: "submissions" },
    ],
    teacher: [
      { label: "Overview", icon: "▦", target: "overview" },
      { label: "Quizzes", icon: "📝", target: "quizzes" },
      { label: "Create Tasks", icon: "➕", target: "manage-tasks" },
      { label: "My Created Tasks", icon: "▤", target: "my-created-tasks" },
      { label: "Performance", icon: "◉", target: "performance" },
      { label: "Submissions", icon: "▤", target: "submissions" },
    ],
    student: [
      { label: "Overview", icon: "⌂", target: "overview" },
      { label: "My Progress", icon: "▥", target: "progress" },
      { label: "Quizzes", icon: "📝", target: "quizzes" },
      { label: "Achievements & Badges", icon: "🏆", target: "achievements" },
      { label: "Available Tasks", icon: "▤", target: "tasks" },
      { label: "Your Records", icon: "▧", target: "records" },
    ],
  };

  const fetchTeacherTasks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load tasks.");
      }

      setTasks(result.tasks || []);
    } catch (err) {
      setTaskError(err.message || "Unable to load tasks.");
    }
  };

  const resetDomainForm = () => {
    setDomainName("");
    setDomainDescription("");
    setEditingDomainId(null);
    setDomainMessage("");
    setDomainError("");
  };

  const handleDomainSubmit = async (event) => {
    event.preventDefault();
    const cleanName = domainName.trim();
    const cleanDescription = domainDescription.trim();

    setDomainMessage("");
    setDomainError("");

    if (!cleanName) {
      setDomainError("Please enter a domain name.");
      return;
    }

    const duplicate = domains.some((domain) =>
      domain.name?.trim().toLowerCase() === cleanName.toLowerCase() &&
      domain._id !== editingDomainId
    );

    if (duplicate) {
      setDomainError("This domain already exists.");
      return;
    }

    setDomainSaving(true);
    try {
      const response = await fetch(
        editingDomainId
          ? `${API_BASE_URL}/api/domains/${editingDomainId}`
          : `${API_BASE_URL}/api/domains`,
        {
          method: editingDomainId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: cleanName, description: cleanDescription }),
        }
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to save domain.");

      const refreshed = await fetch(`${API_BASE_URL}/api/domains`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const refreshedResult = await refreshed.json();
      if (!refreshed.ok) throw new Error(refreshedResult.message || "Domain saved, but refresh failed.");
      setDomains(refreshedResult.domains || []);
      resetDomainForm();
      setDomainMessage(result.message || (editingDomainId ? "Domain updated successfully." : "Domain added successfully."));
      showToast(result.message || "Domain saved successfully.", "success");
    } catch (err) {
      setDomainError(err.message || "Unable to save domain.");
    } finally {
      setDomainSaving(false);
    }
  };

  const handleEditDomain = (domain) => {
    setEditingDomainId(domain._id);
    setDomainName(domain.name || "");
    setDomainDescription(domain.description || "");
    setDomainMessage("");
    setDomainError("");
    document.getElementById("manage-domains")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDeleteDomain = async (domain) => {
    const confirmed = window.confirm(
      `Delete the domain "${domain.name}"? Existing tasks and submissions must remain safe.`
    );

    if (!confirmed) return;

    setDomainDeletingId(domain._id);
    setDomainMessage("");
    setDomainError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/domains/${domain._id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete domain.");
      }

      setDomains((previous) =>
        previous.filter((item) => item._id !== domain._id)
      );

      setTasks((previous) =>
        previous.map((task) => {
          const taskDomainId = task.domain?._id || task.domain;

          return String(taskDomainId) === String(domain._id)
            ? {
              ...task,
              domain: { _id: domain._id, name: domain.name },
            }
            : task;
        })
      );

      if (editingDomainId === domain._id) resetDomainForm();

      const successMessage =
        result.message || "Domain deleted successfully.";

      setDomainMessage(successMessage);
      showToast(successMessage, "success");
    } catch (err) {
      const errorMessage = err.message || "Unable to delete domain.";

      setDomainError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setDomainDeletingId(null);
    }
  };

  const resetTaskForm = () => {
    setTaskTitle("");
    setTaskDescription("");
    setTaskDomain("");
    setTaskLevel("beginner");
    setTaskDeadline("");
    setEditingTaskId(null);
  };

  const handleTaskSubmit = async (event) => {
    event.preventDefault();

    setTaskMessage("");
    setTaskError("");

    if (
      !taskTitle.trim() ||
      !taskDescription.trim() ||
      !taskDomain ||
      !taskLevel ||
      !taskDeadline
    ) {
      const message = "Please fill in all task details.";
      setTaskError(message);
      showToast(message, "warning");
      return;
    }

    setTaskSaving(true);

    try {
      const isEditing = Boolean(editingTaskId);

      const url = isEditing
        ? `${API_BASE_URL}/api/tasks/${editingTaskId}`
        : `${API_BASE_URL}/api/tasks`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: taskTitle.trim(),
          description: taskDescription.trim(),
          domain: taskDomain,
          level: taskLevel,
          deadline: taskDeadline,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save task.");
      }

      const successMessage =
        result.message ||
        (isEditing
          ? "Task updated successfully."
          : "Task created successfully.");

      setTaskMessage(successMessage);
      showToast(successMessage, "success");

      resetTaskForm();
      await fetchTeacherTasks();
    } catch (err) {
      const errorMessage = err.message || "Something went wrong.";
      setTaskError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setTaskSaving(false);
    }
  };

  const handleEditTask = (task) => {
    setEditingTaskId(task._id);
    setTaskTitle(task.title || "");
    setTaskDescription(task.description || "");
    setTaskDomain(task.domain?._id || task.domain || "");
    setTaskLevel(task.level || "beginner");

    const deadline = new Date(task.deadline);
    const localDeadline = new Date(
      deadline.getTime() - deadline.getTimezoneOffset() * 60000
    );

    setTaskDeadline(localDeadline.toISOString().slice(0, 16));
    setTaskMessage("");
    setTaskError("");

    document.getElementById("manage-tasks")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setTaskDeletingId(taskId);
    setTaskMessage("");
    setTaskError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/tasks/${taskId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete task.");
      }

      setTasks((previous) =>
        previous.filter((task) => task._id !== taskId)
      );

      if (editingTaskId === taskId) {
        resetTaskForm();
      }

      const successMessage =
        result.message || "Task deleted successfully.";

      setTaskMessage(successMessage);
      showToast(successMessage, "success");
    } catch (err) {
      const errorMessage = err.message || "Something went wrong.";
      setTaskError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setTaskDeletingId(null);
    }
  };

  const handleAdminDeleteTask = async (taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task? This action cannot be undone."
    );

    if (!confirmed) return;

    setAdminTaskDeletingId(taskId);
    setTaskError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/tasks/${taskId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete task.");
      }

      setTasks((previous) =>
        previous.filter((task) => task._id !== taskId)
      );

      setSelectedAdminTask((previous) =>
        previous?._id === taskId ? null : previous
      );

      showToast(result.message || "Task deleted successfully.", "success");
    } catch (err) {
      showToast(err.message || "Unable to delete task.", "error");
    } finally {
      setAdminTaskDeletingId(null);
    }
  };

  const handleCreateTeacher = async (event) => {
    event.preventDefault();
    setTeacherCreateMessage("");
    setTeacherCreateError("");

    if (!teacherName.trim() || !teacherEmail.trim() || !teacherPassword) {
      const message = "Please fill in all teacher details.";
      setTeacherCreateError(message);
      showToast(message, "warning");
      return;
    }

    if (teacherPassword.length < 8) {
      const message = "Password must be at least 8 characters.";
      setTeacherCreateError(message);
      showToast(message, "warning");
      return;
    }

    setCreatingTeacher(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/create-teacher`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: teacherName.trim(),
            email: teacherEmail.trim(),
            password: teacherPassword,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to create teacher account.");
      }

      const successMessage =
        result.message || "Teacher account created successfully.";

      setTeacherCreateMessage(successMessage);
      showToast(successMessage, "success");

      setTeacherName("");
      setTeacherEmail("");
      setTeacherPassword("");

      const usersResponse = await fetch(
        `${API_BASE_URL}/api/auth/users`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const usersResult = await usersResponse.json();

      if (usersResponse.ok) {
        setUsers(usersResult.users || []);
      }
    } catch (err) {
      const errorMessage = err.message || "Something went wrong.";
      setTeacherCreateError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setCreatingTeacher(false);
    }
  };

  const handleToggleUserStatus = async (targetUser) => {
    if (!targetUser?._id || statusLoadingId) return;

    const nextStatus = targetUser.isActive === false;

    setStatusLoadingId(targetUser._id);
    setStatusMessage("");
    setStatusError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/users/${targetUser._id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: nextStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update account status.");
      }

      const updatedUser = result.user;

      if (!updatedUser) {
        throw new Error("Updated user details were not returned by the server.");
      }

      setUsers((previous) =>
        previous.map((item) =>
          item._id === updatedUser._id ? updatedUser : item
        )
      );

      setSelectedTeacher((previous) =>
        previous?._id === updatedUser._id ? updatedUser : previous
      );

      setSelectedStudent((previous) =>
        previous?._id === updatedUser._id ? updatedUser : previous
      );

      const successMessage = `${updatedUser.name}'s account has been ${nextStatus ? "activated" : "deactivated"
        } successfully.`;

      setStatusMessage(successMessage);
      showToast(successMessage, "success");
    } catch (err) {
      const errorMessage = err.message || "Something went wrong.";
      setStatusError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setStatusLoadingId(null);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget?._id) return;

    setDeleteLoading(true);
    setDeleteMessage("");
    setDeleteError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/users/${deleteTarget._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete this account.");
      }

      const deletedId = deleteTarget._id;

      setUsers((previous) =>
        previous.filter((item) => item._id !== deletedId)
      );

      setSelectedTeacher((previous) =>
        previous?._id === deletedId ? null : previous
      );

      setSelectedStudent((previous) =>
        previous?._id === deletedId ? null : previous
      );

      setDeleteTarget(null);

      const successMessage =
        result.message || "User account deleted successfully.";

      setDeleteMessage(successMessage);
      showToast(successMessage, "success");
    } catch (err) {
      const errorMessage = err.message || "Something went wrong.";
      setDeleteError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSubmission = async (taskId) => {
    if (!answer.trim() && !selectedFile) {
      const message = "Please enter an answer or select a file.";
      setSubmissionMessage(message);
      showToast(message, "warning");
      return;
    }

    const formData = new FormData();
    formData.append("taskId", taskId);

    if (answer.trim()) formData.append("answer", answer);
    if (selectedFile) formData.append("file", selectedFile);

    setSubmitting(true);
    setSubmissionMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/submissions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Submission failed.");
      }

      const successMessage = result.message || "Task submitted successfully.";

      setSubmissionMessage(successMessage);
      showToast(successMessage, "success");

      setAnswer("");
      setSelectedFile(null);

      await fetchStudentSubmissions();
      await fetchStudentBadges();
    } catch (err) {
      const errorMessage = err.message || "Submission failed.";
      setSubmissionMessage(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const fetchStudentSubmissions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/submissions`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load your submissions.");
      }

      setSubmissions(result.submissions || []);
    } catch (err) {
      console.error("Student submissions error:", err);
    }
  };

  const fetchStudentBadges = async () => {
    if (role !== "student" || !token) return;

    setBadgesLoading(true);
    setBadgesError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/badges`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load achievements.");
      }

      setStudentBadges(result.badges || []);
    } catch (err) {
      setBadgesError(err.message || "Unable to load achievements.");
    } finally {
      setBadgesLoading(false);
    }
  };

  // =========================================
  // DATABASE NOTIFICATIONS - ALL USER ROLES
  // =========================================
  const fetchNotifications = async (showNewToasts = true) => {
    if (!token) return;

    try {
      setNotificationsLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load notifications.");
      }

      const notificationList = result.notifications || [];
      setNotifications(notificationList);

      // Load existing history silently on the first request after login.
      if (!hasInitializedNotifications.current) {
        seenNotificationIds.current = new Set(
          notificationList.map((item) => String(item._id))
        );
        hasInitializedNotifications.current = true;
        return;
      }

      if (showNewToasts) {
        const newNotifications = notificationList
          .filter((item) => {
            const id = String(item._id);
            if (seenNotificationIds.current.has(id)) return false;
            seenNotificationIds.current.add(id);
            return true;
          })
          .reverse();

        newNotifications.forEach((notification) => {
          const title = notification.title || "New Notification";
          const message = notification.message || "";
          const target = getNotificationTarget(notification);
          showToast(
            message ? `${title}: ${message}` : title,
            "info",
            {
              label: "View",
              onClick: () => openNotificationTarget(target),
            }
          );
        });
      } else {
        notificationList.forEach((item) =>
          seenNotificationIds.current.add(String(item._id))
        );
      }
    } catch (err) {
      console.error("Notification polling error:", err);
      setNotificationError(err.message || "Unable to load notifications.");
    } finally {
      setNotificationsLoading(false);
    }
  };

  const getNotificationTarget = (notification) => {
  const title = (notification?.title || "").toLowerCase();

  // Student Registration
  if (title.includes("student registered")) {
    return "manage-students";
  }

   // Achievement / Badge Notifications
  if (
    title.includes("badge") ||
    title.includes("achievement")
  ) {
    return "achievements";
  }

  // Quiz Notifications
  if (title.includes("quiz")) {
  return "quizzes";
}

  // Submission Notifications
  if (
    title.includes("submission") ||
    title.includes("resubmission") ||
    title.includes("resubmitted")
  ) {
    return role === "student" ? "progress" : "submissions";
  }

  // Task Notifications
  if (title.includes("task")) {
    if (role === "student") return "tasks";
    if (role === "teacher") return "my-created-tasks";
    return "manage-admin-tasks";
  }

  return role === "student" ? "progress" : "overview";
};

  const openNotificationTarget = (target) => {
    setNotificationsOpen(false);
    setActiveMenu(target);
    window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const markNotificationRead = async (notificationId) => {
    if (!notificationId) return;
    setNotificationActionId(notificationId);
    setNotificationError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notifications/${notificationId}/read`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Unable to mark notification as read.");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notificationId ? { ...item, isRead: true } : item
        )
      );
    } catch (err) {
      setNotificationError(err.message || "Unable to update notification.");
    } finally {
      setNotificationActionId(null);
    }
  };

  const markAllNotificationsRead = async () => {
    setNotificationActionId("all");
    setNotificationError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notifications/read-all`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to mark all notifications as read."
        );
      }

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );

      showToast("All notifications marked as read.", "success");
    } catch (err) {
      const errorMessage =
        err.message || "Unable to update notifications.";

      setNotificationError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setNotificationActionId(null);
    }
  };

  const deleteNotification = async (id) => {
    try {
      setNotificationDeleteId(id);

      const response = await fetch(
        `${API_BASE_URL}/api/notifications/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete notification.");
      }

      setNotifications((prev) =>
        prev.filter((notification) => notification._id !== id)
      );

      showToast("Notification deleted successfully.", "success");
    } catch (error) {
      showToast(error.message || "Failed to delete notification.", "error");
    } finally {
      setNotificationDeleteId(null);
    }
  };

  const clearAllNotifications = async () => {
    if (notifications.length === 0 || clearingNotifications) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete all notifications? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setClearingNotifications(true);

      const response = await fetch(
        `${API_BASE_URL}/api/notifications/clear-all`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to clear notifications.");
      }

      setNotifications([]);
      showToast("All notifications cleared successfully.", "success");
    } catch (error) {
      showToast(error.message || "Failed to clear notifications.", "error");
    } finally {
      setClearingNotifications(false);
    }
  };

  useEffect(() => {
    if (!token) {
      seenNotificationIds.current = new Set();
      hasInitializedNotifications.current = false;
      setNotifications([]);
      return;
    }

    let isMounted = true;
    const load = async () => {
      if (isMounted) await fetchNotifications(true);
    };

    load();
    const notificationInterval = window.setInterval(load, 10000);

    return () => {
      isMounted = false;
      window.clearInterval(notificationInterval);
    };
  }, [token, role, showToast]);

  useEffect(() => {
    if (role !== "student" || !token) return;

    const fetchStudentData = async () => {
      setLoading(true);
      setError("");

      try {
        const taskResponse = await fetch(`${API_BASE_URL}/api/tasks`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const taskResult = await taskResponse.json();

        if (!taskResponse.ok) {
          throw new Error(taskResult.message || "Unable to load tasks.");
        }

        setTasks(taskResult.tasks || []);

        const domainResponse = await fetch(`${API_BASE_URL}/api/domains`, {
          headers: { Authorization: `Bearer ${token}` },
        });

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

  useEffect(() => {
    if (role !== "teacher" || !token) return;

    const fetchTeacherData = async () => {
      setLoading(true);
      setTaskError("");

      try {
        const [taskResponse, domainResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/tasks`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/api/domains`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        const taskResult = await taskResponse.json();
        const domainResult = await domainResponse.json();

        if (!taskResponse.ok) {
          throw new Error(taskResult.message || "Unable to load tasks.");
        }

        if (!domainResponse.ok) {
          throw new Error(domainResult.message || "Unable to load domains.");
        }

        setTasks(taskResult.tasks || []);
        setDomains(domainResult.domains || []);
      } catch (err) {
        setTaskError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchTeacherData();
  }, [role, token]);

  useEffect(() => {
    if (role !== "admin" || !token) return;

    const fetchAdminTasks = async () => {
      setLoading(true);
      setTaskError("");

      try {
        const [taskResponse, domainResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/tasks`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE_URL}/api/domains`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const taskResult = await taskResponse.json();
        const domainResult = await domainResponse.json();

        if (!taskResponse.ok) {
          throw new Error(taskResult.message || "Unable to load tasks.");
        }

        if (!domainResponse.ok) {
          throw new Error(domainResult.message || "Unable to load domains.");
        }

        setTasks(taskResult.tasks || []);
        setDomains(domainResult.domains || []);
      } catch (err) {
        setTaskError(err.message || "Unable to load tasks.");
      } finally {
        setLoading(false);
      }
    };

    fetchAdminTasks();
  }, [role, token]);

  useEffect(() => {
    if ((role !== "teacher" && role !== "admin") || !token) return;

    const fetchSubmissions = async () => {
      setReviewLoading(true);
      setReviewError("");

      try {
        const response = await fetch(`${API_BASE_URL}/api/submissions`, {
          headers: { Authorization: `Bearer ${token}` },
        });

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


  useEffect(() => {
    if (role !== "student" || !token) return;

    const fetchQuizAttempts = async () => {
      setQuizAttemptsLoading(true);
      setQuizAttemptsError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/quizzes/attempts/all`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load quiz results."
          );
        }

        setQuizAttempts(result.attempts || []);
      } catch (err) {
        setQuizAttemptsError(
          err.message || "Unable to load quiz results."
        );
      } finally {
        setQuizAttemptsLoading(false);
      }
    };

    fetchQuizAttempts();
  }, [role, token]);

  useEffect(() => {
  if (role !== "student" || !token) return;

  const fetchQuizProgress = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/quizzes/attempts/progress`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load quiz progress.");
      }

      setQuizAttemptsForProgress(result.attempts || []);
    } catch (err) {
      console.error("Quiz progress error:", err.message);
    }
  };

  fetchQuizProgress();
}, [role, token]);


  useEffect(() => {
    if (role !== "student" || !token) return;
    fetchStudentBadges();
  }, [role, token]);

  useEffect(() => {
    const fetchUsers = async () => {
      if (role !== "admin" || !token) return;

      setUsersLoading(true);
      setUsersError("");

      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/users`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch users.");
        }

        setUsers(data.users || []);
      } catch (error) {
        setUsersError(error.message);
      } finally {
        setUsersLoading(false);
      }
    };

    fetchUsers();
  }, [role, token]);

  const filteredUsers = users.filter((item) => {
    const search = userSearch.toLowerCase();

    return (
      item.name?.toLowerCase().includes(search) ||
      item.email?.toLowerCase().includes(search)
    );
  });

  const filteredTeachers = users.filter((item) => {
    if (item.role !== "teacher") return false;
    const search = teacherSearch.toLowerCase();
    return (
      item.name?.toLowerCase().includes(search) ||
      item.email?.toLowerCase().includes(search)
    );
  });

  const filteredStudents = users.filter((item) => {
    if (item.role !== "student") return false;
    const search = studentSearch.toLowerCase();
    return (
      item.name?.toLowerCase().includes(search) ||
      item.email?.toLowerCase().includes(search)
    );
  });

  const totalUsers = users.length;

  const totalTeachers = users.filter(
    (item) => item.role === "teacher"
  ).length;

  const totalStudents = users.filter(
    (item) => item.role === "student"
  ).length;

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

  const handleReview = async () => {
    if (!selectedSubmission) return;

    if (marks === "" || !feedback.trim()) {
      const message = "Please enter marks and feedback.";
      setReviewMessage(message);
      showToast(message, "warning");
      return;
    }

    const marksValue = Number(marks);

    if (!Number.isInteger(marksValue) || marksValue < 0 || marksValue > 100) {
      const message = "Marks must be a whole number between 0 and 100.";
      setReviewMessage(message);
      showToast(message, "warning");
      return;
    }

    setReviewing(true);
    setReviewMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/submissions/${selectedSubmission._id}/review`,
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

      const successMessage =
        result.message || "Submission reviewed successfully.";

      setReviewMessage(successMessage);
      showToast(successMessage, "success");
    } catch (err) {
      const errorMessage = err.message || "Something went wrong.";
      setReviewMessage(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setReviewing(false);
    }
  };
  if (!data) return <p>Dashboard not found.</p>;

  const filteredTasks = tasks.filter((task) => {
    const matchesDomain =
      domainFilter === "all" || task.domain?.name === domainFilter;
    const matchesLevel = levelFilter === "all" || task.level === levelFilter;
    return matchesDomain && matchesLevel;
  });

  const filteredTeacherTasks = teacherTasks.filter((task) => {
    const search = teacherTaskSearch.toLowerCase().trim();

    const matchesSearch = task.title?.toLowerCase().includes(search);

    const matchesDomain =
      teacherTaskDomainFilter === "all" ||
      task.domain?.name === teacherTaskDomainFilter;

    const matchesLevel =
      teacherTaskLevelFilter === "all" ||
      task.level === teacherTaskLevelFilter;

    return matchesSearch && matchesDomain && matchesLevel;
  });

  const filteredAdminTasks = tasks.filter((task) => {
    const search = adminTaskSearch.toLowerCase().trim();

    const matchesSearch = task.title?.toLowerCase().includes(search);

    const matchesDomain =
      adminTaskDomainFilter === "all" ||
      task.domain?.name === adminTaskDomainFilter;

    const matchesLevel =
      adminTaskLevelFilter === "all" ||
      task.level === adminTaskLevelFilter;

    return matchesSearch && matchesDomain && matchesLevel;
  });

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getSubmissionTaskTitle = (submission) => {
    return (
      submission.task?.title ||
      submission.taskSnapshot?.title ||
      "Deleted Task"
    );
  };

  const getSubmissionTaskLevel = (submission) => {
    return (
      submission.task?.level ||
      submission.taskSnapshot?.level ||
      "Task"
    );
  };

  const getSubmissionTaskDescription = (submission) => {
    return (
      submission.task?.description ||
      submission.taskSnapshot?.description ||
      "Task details are not available."
    );
  };

  const getSubmissionTaskDomain = (submission) => {
    return (
      submission.task?.domain?.name ||
      submission.taskSnapshot?.domain ||
      "General"
    );
  };

  const isDeletedTaskSubmission = (submission) => {
    return !submission.task && Boolean(submission.taskSnapshot);
  };

  const filteredSubmissions = submissions.filter((submission) => {
    if (submissionStatusFilter === "all") return true;
    if (submissionStatusFilter === "pending") return submission.status !== "reviewed";
    if (submissionStatusFilter === "reviewed") return submission.status === "reviewed";
    return true;
  });

  const submissionColumns = [
    filteredSubmissions.filter((_, index) => index % 2 === 0),
    filteredSubmissions.filter((_, index) => index % 2 === 1),
  ];

  const submittedTaskIds = new Set(
    submissions.map((submission) => submission.task?._id || submission.task)
  );

  const completedTasks = tasks.filter((task) =>
    submittedTaskIds.has(task._id)
  ).length;

  const pendingTasks = Math.max(tasks.length - completedTasks, 0);

  const reviewedSubmissions = [
    ...new Map(
      submissions
        .filter(
          (submission) =>
            submission.status === "reviewed" &&
            submission.marks !== null &&
            submission.marks !== undefined
        )
        .map((submission) => [submission._id, submission])
    ).values(),
  ];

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

  const levelProgress = ["beginner", "intermediate", "advanced"].map((level) => {
    const levelTasks = tasks.filter((task) => task.level === level);
    const submitted = levelTasks.filter((task) =>
      submittedTaskIds.has(task._id)
    ).length;

    return { level, total: levelTasks.length, submitted };
  });

  const submittedQuizAttempts = quizAttemptsForProgress.filter(
  (attempt) => attempt.status === "submitted"
);

const quizzesAttempted = submittedQuizAttempts.length;

const averageQuizScore =
  quizzesAttempted > 0
    ? Math.round(
        submittedQuizAttempts.reduce(
          (total, attempt) => total + Number(attempt.percentage || 0),
          0
        ) / quizzesAttempted
      )
    : 0;

const highestQuizScore =
  quizzesAttempted > 0
    ? Math.max(
        ...submittedQuizAttempts.map((attempt) =>
          Number(attempt.percentage || 0)
        )
      )
    : 0;

  // Daily learning activity is based on task submissions and completed quizzes.
  const getLocalDateKey = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const activityDateKeys = [
    ...submissions.map((item) => getLocalDateKey(item.submittedAt || item.createdAt)),
    ...quizAttemptsForProgress
      .filter((item) => item.status === "submitted")
      .map((item) => getLocalDateKey(item.submittedAt || item.createdAt)),
  ].filter(Boolean);

  const activityDateSet = new Set(activityDateKeys);
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getLocalDateKey(yesterday);

  const sortedActivityDates = [...activityDateSet].sort();
  const latestActivityKey = sortedActivityDates[sortedActivityDates.length - 1];
  const streakAnchorKey =
    latestActivityKey === todayKey || latestActivityKey === yesterdayKey
      ? latestActivityKey
      : null;

  let currentLearningStreak = 0;
  if (streakAnchorKey) {
    const cursor = new Date(`${streakAnchorKey}T12:00:00`);
    while (activityDateSet.has(getLocalDateKey(cursor))) {
      currentLearningStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  let longestLearningStreak = 0;
  let runningLearningStreak = 0;
  let previousActivityDate = null;

  sortedActivityDates.forEach((dateKey) => {
    const currentDate = new Date(`${dateKey}T12:00:00`);
    if (previousActivityDate) {
      const dayDifference = Math.round(
        (currentDate - previousActivityDate) / 86400000
      );
      runningLearningStreak =
        dayDifference === 1 ? runningLearningStreak + 1 : 1;
    } else {
      runningLearningStreak = 1;
    }
    longestLearningStreak = Math.max(
      longestLearningStreak,
      runningLearningStreak
    );
    previousActivityDate = currentDate;
  });

  const weekStart = new Date(today);
  weekStart.setHours(12, 0, 0, 0);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  const weeklyLearningDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return {
      label: ["M", "T", "W", "T", "F", "S", "S"][index],
      dateKey: getLocalDateKey(date),
      isToday: getLocalDateKey(date) === todayKey,
      isActive: activityDateSet.has(getLocalDateKey(date)),
    };
  });

  const studentPerformance = Object.values(
    submissions.reduce((result, submission) => {
      const studentId = submission.student?._id || submission.student;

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

  const visibleHistorySubmissions = submissions.filter(
    (submission) => !submission.hiddenFromStudent
  );
  const visibleQuizAttempts = quizAttempts.filter(
    (attempt) =>
      attempt.status === "submitted" && !attempt.hiddenFromStudent
  );

  return (
    <main className="dashboard-page">
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <a className="sidebar-brand" href={`/${role}`}>
            LearnHub<span>.</span>
          </a>

          <div className="sidebar-institute">
            <div>
              <strong>Learning Space</strong>
            </div>
          </div>

          <div className="sidebar-section-label centre">MENU</div>


          <nav className="sidebar-navigation">
            {navigationItems[role].map((item) => (

              <a
                href={`#${item.target}`}
                className={`sidebar-nav-link ${activeMenu === item.target ? "active" : ""
                  }`}
                key={item.target}
                onClick={(e) => {
                  if (item.target === "quizzes") {
                    e.preventDefault();
                    setActiveMenu("quizzes");
                    document.getElementById("quizzes")?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  } else {
                    setActiveMenu(item.target);
                    if (item.target === "achievements") {
                      fetchStudentBadges();
                    }
                  }
                }}
              >
                <span className="sidebar-nav-icon">{item.icon}</span>
                {item.label}
              </a>

            ))}
          </nav>


          <div className="sidebar-bottom">
            <div className="sidebar-user">
              <div className="sidebar-avatar">
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt="Profile"
                  />
                ) : (
                  user?.name?.charAt(0)?.toUpperCase() || "U"
                )}
              </div>

              <div className="sidebar-user-info">
                <strong>{user?.name || "User"}</strong>
                <small>{role}</small>
              </div>
            </div>

            <button
              className="sidebar-profile-button"
              onClick={() => navigate("/profile")}
            >
              <span>⚙</span> My Profile
            </button>

            <button className="sidebar-logout-button" onClick={handleLogout}>
              <span>↪</span> Logout
            </button>
          </div>
        </aside>

        <div className="dashboard-main">
          <header className="dashboard-topbar">
            <div>
              <span className="topbar-label">LEARNING MANAGEMENT SYSTEM</span>
              <h2>{data.title}</h2>
            </div>

            <div className="topbar-actions">
              <button
                type="button"
                className="theme-toggle-button"
                onClick={toggleTheme}
                title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
              >
                {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
              </button>

              <div className="notification-wrapper">
                <button
                  type="button"
                  className={`notification-bell-button ${notificationsOpen ? "active" : ""}`}
                  onClick={() => {
                    setNotificationsOpen((previous) => !previous);
                    setNotificationError("");
                  }}
                  aria-label="Open notifications"
                  aria-expanded={notificationsOpen}
                >
                  <span className="notification-bell-icon">🔔</span>
                  {notifications.some((item) => !item.isRead) && (
                    <span className="notification-unread-count">
                      {notifications.filter((item) => !item.isRead).length > 99
                        ? "99+"
                        : notifications.filter((item) => !item.isRead).length}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <>
                    <button
                      type="button"
                      className="notification-dismiss-layer"
                      aria-label="Close notifications"
                      onClick={() => setNotificationsOpen(false)}
                    />
                    <div className="notification-panel">
                      <div className="notification-panel-header">
                        <div>
                          <h3>Notifications</h3>
                          <p>{notifications.filter((item) => !item.isRead).length} unread</p>
                        </div>
                        <button
                          type="button"
                          className="notification-panel-close"
                          onClick={() => setNotificationsOpen(false)}
                          aria-label="Close"
                        >
                          ×
                        </button>
                      </div>

                      {notificationError && (
                        <p className="notification-panel-error">{notificationError}</p>
                      )}

                      <div className="notification-panel-toolbar">
                        {notifications.some((item) => !item.isRead) && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            disabled={notificationActionId === "all"}
                          >
                            {notificationActionId === "all" ? "Updating..." : "Mark all as read"}
                          </button>
                        )}
                        <button
                          type="button"
                          className="notification-clear-all"
                          onClick={clearAllNotifications}
                          disabled={notifications.length === 0 || clearingNotifications}
                        >
                          {clearingNotifications ? "Clearing..." : "Clear All"}
                        </button>
                      </div>

                      <div className="notification-list">
                        {notificationsLoading && notifications.length === 0 ? (
                          <p className="notification-empty">Loading notifications...</p>
                        ) : notifications.length === 0 ? (
                          <div className="notification-empty">
                            <span>♢</span>
                            <strong>No notifications yet</strong>
                            <p>New updates will appear here.</p>
                          </div>
                        ) : (
                          notifications.map((notification) => {
                            const target = getNotificationTarget(notification);
                            return (
                              <article
                                className={`notification-item ${notification.isRead ? "read" : "unread"}`}
                                key={notification._id}
                              >
                                <span className="notification-item-dot" />
                                <div className="notification-item-content">
                                  <div className="notification-item-title-row">
                                    <strong>{notification.title}</strong>
                                    <small>
                                      {notification.createdAt
                                        ? new Date(notification.createdAt).toLocaleString("en-IN", {
                                          day: "numeric",
                                          month: "short",
                                          hour: "numeric",
                                          minute: "2-digit",
                                        })
                                        : ""}
                                    </small>
                                  </div>
                                  <p>{notification.message}</p>
                                  <div className="notification-item-actions">
                                    <button
                                      type="button"
                                      className="notification-view-button"
                                      onClick={async () => {
                                        if (!notification.isRead) {
                                          await markNotificationRead(notification._id);
                                        }
                                        openNotificationTarget(target);
                                      }}
                                    >
                                      View
                                    </button>
                                    {!notification.isRead && (
                                      <button
                                        type="button"
                                        className="notification-read-button"
                                        onClick={() => markNotificationRead(notification._id)}
                                        disabled={notificationActionId === notification._id}
                                      >
                                        {notificationActionId === notification._id
                                          ? "Saving..."
                                          : "Mark as read"}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      className="notification-delete-button"
                                      onClick={() => deleteNotification(notification._id)}
                                      disabled={notificationDeleteId === notification._id}
                                    >
                                      {notificationDeleteId === notification._id
                                        ? "Deleting..."
                                        : "Delete"}
                                    </button>
                                  </div>
                                </div>
                              </article>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button
                className="topbar-profile"
                onClick={() => navigate("/profile")}
              >
                <div className="topbar-avatar">
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt="Profile"
                    />
                  ) : (
                    user?.name?.charAt(0)?.toUpperCase() || "U"
                  )}
                </div>
                <div>
                  <strong>{user?.name || "User"}</strong>
                  <small>{role}</small>
                </div>
                <span className="topbar-chevron">⌄</span>
              </button>
            </div>
          </header>

          <div className="dashboard-content">
            <section className="dashboard-welcome" id="overview">
              <div>
                <span className="welcome-eyebrow">YOUR LEARNING SPACE</span>
                <h1>Welcome back, {user?.name?.split(" ")[0] || "User"} !</h1>
                <p>{data.description}</p>
              </div>
              <div className="welcome-decoration">✦</div>
            </section>

            <section className="dashboard-modules">
              {data.modules.map((module, index) => {
                const moduleIcons = ["📊", "👥", "📝", "📈"];
                const moduleColors = ["blue", "purple", "orange", "green"];

                return (
                  <article className={`module-card module-${moduleColors[index]}`} key={module}>
                    <div className="module-card-icon">
                      {moduleIcons[index]}
                    </div>
                    <div className="module-card-content">
                      <h2>{module}</h2>
                      <p>
                        Manage and access your {module.toLowerCase()} here.
                      </p>
                    </div>
                    <span className="module-card-arrow">↗</span>
                  </article>
                );
              })}
            </section>

            {["admin", "teacher"].includes(role) && (
              <section id="quizzes" className="quiz-dashboard-section">
                <Quizzes embedded />
              </section>
            )}

            {role === "teacher" && (
              <section className="user-management-section" id="manage-tasks">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">TASK MANAGEMENT</span>
                    <h2>{editingTaskId ? "Edit Task" : "Create New Task"}</h2>
                    <p>
                      Create learning tasks and manage the tasks assigned by you.
                    </p>
                  </div>
                </div>

                <form className="create-teacher-card" onSubmit={handleTaskSubmit}>
                  <div className="create-teacher-grid">
                    <div className="create-teacher-field">
                      <label htmlFor="task-title">Task Title</label>
                      <input
                        id="task-title"
                        type="text"
                        placeholder="Enter task title"
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className="create-teacher-field">
                      <label htmlFor="task-domain">Learning Domain</label>
                      <select
                        id="task-domain"
                        value={taskDomain}
                        onChange={(e) => setTaskDomain(e.target.value)}
                        required
                      >
                        <option value="">Select Domain</option>
                        {domains.map((domain) => (
                          <option key={domain._id} value={domain._id}>
                            {domain.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="create-teacher-field">
                      <label htmlFor="task-level">Difficulty Level</label>
                      <select
                        id="task-level"
                        value={taskLevel}
                        onChange={(e) => setTaskLevel(e.target.value)}
                        required
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>

                    <div className="create-teacher-field">
                      <label htmlFor="task-deadline">Submission Deadline</label>
                      <input
                        id="task-deadline"
                        type="datetime-local"
                        value={taskDeadline}
                        onChange={(e) => setTaskDeadline(e.target.value)}
                        min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                          .toISOString()
                          .slice(0, 16)}
                        required
                      />
                    </div>
                  </div>

                  <div className="create-teacher-field">
                    <label htmlFor="task-description">Task Description</label>
                    <textarea
                      id="task-description"
                      rows="5"
                      placeholder="Explain the task and its requirements..."
                      value={taskDescription}
                      onChange={(e) => setTaskDescription(e.target.value)}
                      required
                    />
                  </div>

                  <div className="user-action-buttons">
                    <button
                      className="create-teacher-button"
                      type="submit"
                      disabled={taskSaving}
                    >
                      {taskSaving
                        ? "Saving..."
                        : editingTaskId
                          ? "Update Task"
                          : "＋ Create Task"}
                    </button>

                    {editingTaskId && (
                      <button
                        type="button"
                        className="view-user-button"
                        onClick={resetTaskForm}
                        disabled={taskSaving}
                      >
                        Cancel Editing
                      </button>
                    )}
                  </div>

                  {taskMessage && (
                    <p className="create-teacher-success">{taskMessage}</p>
                  )}

                  {taskError && (
                    <p className="create-teacher-error">{taskError}</p>
                  )}
                </form>

                <div
                  className="section-heading"
                  id="my-created-tasks"
                  style={{ marginTop: "35px" }}
                >
                  <div>
                    <span className="section-eyebrow">YOUR TASKS</span>
                    <h2>My Created Tasks</h2>
                    <p>View, search, filter, edit and delete your created tasks.</p>
                  </div>

                  <span className="task-count">
                    {filteredTeacherTasks.length} Tasks
                  </span>
                </div>

                <div className="task-filters teacher-task-filters">
                  <input
                    type="text"
                    placeholder="Search tasks by title..."
                    value={teacherTaskSearch}
                    onChange={(e) => setTeacherTaskSearch(e.target.value)}
                  />

                  <select
                    value={teacherTaskDomainFilter}
                    onChange={(e) => setTeacherTaskDomainFilter(e.target.value)}
                  >
                    <option value="all">All Domains</option>
                    {domains.map((domain) => (
                      <option key={domain._id} value={domain.name}>
                        {domain.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={teacherTaskLevelFilter}
                    onChange={(e) => setTeacherTaskLevelFilter(e.target.value)}
                  >
                    <option value="all">All Difficulty Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                {loading && (
                  <p className="task-message">Loading your tasks...</p>
                )}

                {!loading && filteredTeacherTasks.length === 0 && (
                  <div className="task-empty">
                    <h3>
                      {teacherTasks.length === 0
                        ? "No tasks created yet"
                        : "No matching tasks found"}
                    </h3>
                    <p>
                      {teacherTasks.length === 0
                        ? "Create your first learning task using the form above."
                        : "Try changing your search or filters."}
                    </p>
                  </div>
                )}

                {!loading && (
                  <div className="task-grid">
                    {filteredTeacherTasks.map((task) => (
                      <article className="task-card available-task-card" key={task._id}>
                        <div className="available-task-header">
                          <span className={`task-level ${task.level}`}>
                            {task.level}
                          </span>

                          <span className="available-task-domain">
                            {task.domain?.name || "General"}
                          </span>
                        </div>

                        <h3>{task.title}</h3>

                        <p className="task-description">
                          {task.description}
                        </p>

                        <div className="task-meta">
                          <span>Deadline: {formatDate(task.deadline)}</span>
                          <span>Created: {formatDate(task.createdAt)}</span>
                        </div>

                        <div className="user-action-buttons">
                          <button
                            type="button"
                            className="view-user-button"
                            onClick={() => handleEditTask(task)}
                            disabled={taskDeletingId === task._id}
                          >
                            Edit Task
                          </button>

                          <button
                            type="button"
                            className="delete-user-button"
                            onClick={() => handleDeleteTask(task._id)}
                            disabled={taskDeletingId === task._id}
                          >
                            {taskDeletingId === task._id
                              ? "Deleting..."
                              : "Delete Task"}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {role === "teacher" && (
              <section className="student-tasks" id="performance">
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
                  <div className="task-grid performance-grid">
                    {studentPerformance.map((student) => (
                      <article className="task-card performance-card" key={student.id}>
                        <div className="performance-card-header">
                          <div className="performance-student">
                            <div className="performance-avatar">
                              {student.name.charAt(0).toUpperCase()}
                            </div>

                            <div className="performance-student-info">
                              <h3>{student.name}</h3>
                              <p>{student.email || "Student account"}</p>
                            </div>
                          </div>

                          <span className="performance-icon">↗</span>
                        </div>

                        <div className="performance-stats">
                          <div className="performance-stat">
                            <span>Submitted</span>
                            <strong>{student.totalSubmitted}</strong>
                          </div>

                          <div className="performance-stat">
                            <span>Reviewed</span>
                            <strong>{student.reviewed}</strong>
                          </div>

                          <div className="performance-stat average-stat">
                            <span>Average Marks</span>
                            <strong>
                              {student.average !== null
                                ? `${student.average}/100`
                                : "—"}
                            </strong>
                          </div>
                        </div>

                        <div className="performance-progress">
                          <div className="performance-progress-info">
                            <strong>Review Completion</strong>
                            <span>
                              {student.totalSubmitted > 0
                                ? Math.round(
                                  (student.reviewed / student.totalSubmitted) * 100
                                )
                                : 0}%
                            </span>
                          </div>

                          <div className="performance-progress-track">
                            <div
                              className="performance-progress-fill"
                              style={{
                                width: `${student.totalSubmitted > 0
                                  ? (student.reviewed / student.totalSubmitted) * 100
                                  : 0
                                  }%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {role === "admin" && (
              <section className="user-management-section" id="create-teacher">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">ACCOUNT CREATION</span>
                    <h2>Create Teacher</h2>
                    <p>Add a teacher account to your institute.</p>
                  </div>
                </div>

                <form className="create-teacher-card" onSubmit={handleCreateTeacher}>
                  <div className="create-teacher-grid">
                    <div className="create-teacher-field">
                      <label htmlFor="teacher-name">Teacher Name</label>
                      <input
                        id="teacher-name"
                        type="text"
                        placeholder="Enter teacher name"
                        value={teacherName}
                        onChange={(e) => setTeacherName(e.target.value)}
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="create-teacher-field">
                      <label htmlFor="teacher-email">Teacher Email</label>
                      <input
                        id="teacher-email"
                        type="email"
                        placeholder="Enter teacher email"
                        value={teacherEmail}
                        onChange={(e) => setTeacherEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>

                    <div className="create-teacher-field">
                      <label htmlFor="teacher-password">Temporary Password</label>
                      <input
                        id="teacher-password"
                        type="password"
                        placeholder="Minimum 8 characters"
                        value={teacherPassword}
                        onChange={(e) => setTeacherPassword(e.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        required
                      />
                    </div>
                  </div>

                  <button className="create-teacher-button" type="submit" disabled={creatingTeacher}>
                    {creatingTeacher ? "Creating Account..." : "＋ Create Teacher"}
                  </button>

                  {teacherCreateMessage && (
                    <p className="create-teacher-success">{teacherCreateMessage}</p>
                  )}
                  {teacherCreateError && (
                    <p className="create-teacher-error">{teacherCreateError}</p>
                  )}
                </form>
              </section>
            )}

            {role === "admin" && (
              <section className="user-management-section" id="manage-users">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">USER MANAGEMENT</span>
                    <h2>Manage Users</h2>
                    <p>View teachers and students registered on LearnHub.</p>
                  </div>
                </div>

                <div className="user-stats-grid">
                  <article className="user-stat-card">
                    <span>Total Users</span>
                    <h3>{totalUsers}</h3>
                  </article>

                  <article className="user-stat-card">
                    <span>Total Teachers</span>
                    <h3>{totalTeachers}</h3>
                  </article>

                  <article className="user-stat-card">
                    <span>Total Students</span>
                    <h3>{totalStudents}</h3>
                  </article>
                </div>

                <div className="user-list-card">
                  <div className="user-list-heading">
                    <div>
                      <h3>All Users</h3>
                      <p>Search accounts by name or email address.</p>
                    </div>

                    <input
                      type="text"
                      placeholder="Search by name or email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                    />
                  </div>

                  {usersLoading ? (
                    <p className="user-list-message">Loading users...</p>
                  ) : usersError ? (
                    <p className="user-list-error">{usersError}</p>
                  ) : filteredUsers.length === 0 ? (
                    <p className="user-list-message">No users found.</p>
                  ) : (
                    <div className="user-table-wrapper">
                      <table className="user-management-table">
                        <thead>
                          <tr>
                            <th>User</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Joined</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredUsers.map((item) => (
                            <tr key={item._id}>
                              <td>
                                <div className="managed-user-name">
                                  {item.profileImage ? (
                                    <img
                                      src={item.profileImage}
                                      alt={item.name}
                                    />
                                  ) : (
                                    <span className="managed-user-avatar">
                                      {item.name?.charAt(0).toUpperCase()}
                                    </span>
                                  )}
                                  <strong>{item.name}</strong>
                                </div>
                              </td>

                              <td>{item.email}</td>

                              <td>
                                <span className={`managed-user-role ${item.role}`}>
                                  {item.role}
                                </span>
                              </td>

                              <td>
                                {item.createdAt
                                  ? new Date(item.createdAt).toLocaleDateString("en-IN")
                                  : "—"}
                              </td>

                              <td>
                                <span
                                  className={`user-status-badge ${item.isActive === false
                                    ? "user-status-inactive"
                                    : "user-status-active"
                                    }`}
                                >
                                  {item.isActive === false ? "Inactive" : "Active"}
                                </span>
                              </td>

                              <td>
                                <div className="user-action-buttons">
                                  <button
                                    type="button"
                                    className="view-user-button"
                                    onClick={() =>
                                      item.role === "teacher"
                                        ? setSelectedTeacher(item)
                                        : setSelectedStudent(item)
                                    }
                                  >
                                    View Details
                                  </button>
                                  <button
                                    type="button"
                                    className={`toggle-user-button ${item.isActive === false ? "activate" : "deactivate"
                                      }`}
                                    onClick={() => handleToggleUserStatus(item)}
                                    disabled={statusLoadingId === item._id}
                                  >
                                    {statusLoadingId === item._id
                                      ? "Updating..."
                                      : item.isActive === false
                                        ? "Activate"
                                        : "Deactivate"}
                                  </button>
                                  <button
                                    type="button"
                                    className="delete-user-button"
                                    onClick={() => {
                                      setDeleteMessage("");
                                      setDeleteError("");
                                      setDeleteTarget(item);
                                    }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            )}

            {role === "admin" && (
              <section className="user-management-section" id="manage-teachers">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">TEACHER MANAGEMENT</span>
                    <h2>Manage Teachers</h2>
                    <p>View all teacher accounts in your institute.</p>
                  </div>
                </div>

                <div className="user-list-card">
                  <div className="user-list-heading">
                    <div>
                      <h3>All Teachers ({totalTeachers})</h3>
                      <p>Teacher name, email address and joining date.</p>
                    </div>

                    <input
                      type="text"
                      placeholder="Search teachers..."
                      value={teacherSearch}
                      onChange={(e) => setTeacherSearch(e.target.value)}
                    />
                  </div>

                  {usersLoading ? (
                    <p className="user-list-message">Loading teachers...</p>
                  ) : usersError ? (
                    <p className="user-list-error">{usersError}</p>
                  ) : filteredTeachers.length === 0 ? (
                    <p className="user-list-message">No teachers found.</p>
                  ) : (
                    <div className="user-table-wrapper">
                      <table className="user-management-table">
                        <thead>
                          <tr>
                            <th>Teacher</th>
                            <th>Email</th>
                            <th>Joined</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredTeachers.map((item) => (
                            <tr key={item._id}>
                              <td>
                                <div className="managed-user-name">
                                  {item.profileImage ? (
                                    <img
                                      src={item.profileImage}
                                      alt={item.name}
                                    />
                                  ) : (
                                    <span className="managed-user-avatar">
                                      {item.name?.charAt(0).toUpperCase()}
                                    </span>
                                  )}
                                  <strong>{item.name}</strong>
                                </div>
                              </td>

                              <td>{item.email}</td>

                              <td>
                                {item.createdAt
                                  ? new Date(item.createdAt).toLocaleDateString("en-IN")
                                  : "—"}
                              </td>

                              <td>
                                <span
                                  className={`user-status-badge ${item.isActive === false
                                    ? "user-status-inactive"
                                    : "user-status-active"
                                    }`}
                                >
                                  {item.isActive === false ? "Inactive" : "Active"}
                                </span>
                              </td>

                              <td>
                                <div className="user-action-buttons">
                                  <button
                                    type="button"
                                    className="view-user-button"
                                    onClick={() => setSelectedTeacher(item)}
                                  >
                                    View Details
                                  </button>
                                  <button
                                    type="button"
                                    className={`toggle-user-button ${item.isActive === false ? "activate" : "deactivate"
                                      }`}
                                    onClick={() => handleToggleUserStatus(item)}
                                    disabled={statusLoadingId === item._id}
                                  >
                                    {statusLoadingId === item._id
                                      ? "Updating..."
                                      : item.isActive === false
                                        ? "Activate"
                                        : "Deactivate"}
                                  </button>
                                  <button
                                    type="button"
                                    className="delete-user-button"
                                    onClick={() => {
                                      setDeleteMessage("");
                                      setDeleteError("");
                                      setDeleteTarget(item);
                                    }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {selectedTeacher && (
                  <div
                    className="user-details-overlay"
                    onClick={() => setSelectedTeacher(null)}
                  >
                    <div
                      className="user-details-modal"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="user-details-close"
                        onClick={() => setSelectedTeacher(null)}
                      >
                        ×
                      </button>

                      <div className="user-details-header">
                        {selectedTeacher.profileImage ? (
                          <img
                            src={selectedTeacher.profileImage}
                            alt={selectedTeacher.name}
                          />
                        ) : (
                          <div className="user-details-avatar">
                            {selectedTeacher.name?.charAt(0).toUpperCase()}
                          </div>
                        )}

                        <h2>{selectedTeacher.name}</h2>
                        <span className="managed-user-role teacher">
                          Teacher
                        </span>
                      </div>

                      <div className="user-details-info">
                        <p>
                          <strong>Name:</strong> {selectedTeacher.name}
                        </p>
                        <p>
                          <strong>Email:</strong> {selectedTeacher.email}
                        </p>
                        <p>
                          <strong>Role:</strong> Teacher
                        </p>
                        <p>
                          <strong>Status:</strong>{" "}
                          <span
                            className={`user-status-badge ${selectedTeacher.isActive === false
                              ? "user-status-inactive"
                              : "user-status-active"
                              }`}
                          >
                            {selectedTeacher.isActive === false ? "Inactive" : "Active"}
                          </span>
                        </p>
                        <p>
                          <strong>Joined:</strong>{" "}
                          {selectedTeacher.createdAt
                            ? new Date(selectedTeacher.createdAt).toLocaleDateString("en-IN")
                            : "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {role === "admin" && (
              <section className="user-management-section" id="manage-students">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">STUDENT MANAGEMENT</span>
                    <h2>Manage Students</h2>
                    <p>View all students registered on LearnHub.</p>
                  </div>
                </div>

                <div className="user-list-card">
                  <div className="user-list-heading">
                    <div>
                      <h3>All Students ({totalStudents})</h3>
                      <p>Student name, email address and joining date.</p>
                    </div>
                    <input
                      type="text"
                      placeholder="Search students..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                    />
                  </div>

                  {usersLoading ? (
                    <p className="user-list-message">Loading students...</p>
                  ) : usersError ? (
                    <p className="user-list-error">{usersError}</p>
                  ) : filteredStudents.length === 0 ? (
                    <p className="user-list-message">No students found.</p>
                  ) : (
                    <div className="user-table-wrapper">
                      <table className="user-management-table">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Email</th>
                            <th>Joined</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredStudents.map((item) => (
                            <tr key={item._id}>
                              <td>
                                <div className="managed-user-name">
                                  {item.profileImage ? (
                                    <img src={item.profileImage} alt={item.name} />
                                  ) : (
                                    <span className="managed-user-avatar">{item.name?.charAt(0).toUpperCase()}</span>
                                  )}
                                  <strong>{item.name}</strong>
                                </div>
                              </td>
                              <td>{item.email}</td>
                              <td>{item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                              <td>
                                <span
                                  className={`user-status-badge ${item.isActive === false
                                    ? "user-status-inactive"
                                    : "user-status-active"
                                    }`}
                                >
                                  {item.isActive === false ? "Inactive" : "Active"}
                                </span>
                              </td>
                              <td>
                                <div className="user-action-buttons">
                                  <button
                                    type="button"
                                    className="view-user-button"
                                    onClick={() => setSelectedStudent(item)}
                                  >
                                    View Details
                                  </button>
                                  <button
                                    type="button"
                                    className={`toggle-user-button ${item.isActive === false ? "activate" : "deactivate"
                                      }`}
                                    onClick={() => handleToggleUserStatus(item)}
                                    disabled={statusLoadingId === item._id}
                                  >
                                    {statusLoadingId === item._id
                                      ? "Updating..."
                                      : item.isActive === false
                                        ? "Activate"
                                        : "Deactivate"}
                                  </button>
                                  <button
                                    type="button"
                                    className="delete-user-button"
                                    onClick={() => {
                                      setDeleteMessage("");
                                      setDeleteError("");
                                      setDeleteTarget(item);
                                    }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {selectedStudent && (
                  <div
                    className="user-details-overlay"
                    onClick={() => setSelectedStudent(null)}
                  >
                    <div
                      className="user-details-modal"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="user-details-close"
                        onClick={() => setSelectedStudent(null)}
                      >
                        ×
                      </button>

                      <div className="user-details-header">
                        {selectedStudent.profileImage ? (
                          <img
                            src={selectedStudent.profileImage}
                            alt={selectedStudent.name}
                          />
                        ) : (
                          <div className="user-details-avatar">
                            {selectedStudent.name?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <h2>{selectedStudent.name}</h2>
                        <span className="managed-user-role student">Student</span>
                      </div>

                      <div className="user-details-info">
                        <p><strong>Name:</strong> {selectedStudent.name}</p>
                        <p><strong>Email:</strong> {selectedStudent.email}</p>
                        <p><strong>Role:</strong> Student</p>
                        <p>
                          <strong>Status:</strong>{" "}
                          <span
                            className={`user-status-badge ${selectedStudent.isActive === false
                              ? "user-status-inactive"
                              : "user-status-active"
                              }`}
                          >
                            {selectedStudent.isActive === false ? "Inactive" : "Active"}
                          </span>
                        </p>
                        <p>
                          <strong>Joined:</strong>{" "}
                          {selectedStudent.createdAt
                            ? new Date(selectedStudent.createdAt).toLocaleDateString("en-IN")
                            : "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {role === "admin" && (
              <section className="user-management-section" id="manage-domains">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">LEARNING STRUCTURE</span>
                    <h2>Manage Domains</h2>
                    <p>Add, update and manage the learning domains available across LearnHub.</p>
                  </div>
                  <span className="task-count">{domains.length} Domains</span>
                </div>

                <form className="create-teacher-card" onSubmit={handleDomainSubmit}>
                  <div className="create-teacher-grid">
                    <div className="create-teacher-field">
                      <label htmlFor="domain-name">Domain Name</label>
                      <input
                        id="domain-name"
                        type="text"
                        placeholder="e.g. Web Development"
                        value={domainName}
                        onChange={(e) => setDomainName(e.target.value)}
                        maxLength={80}
                        required
                      />
                    </div>
                    <div className="create-teacher-field">
                      <label htmlFor="domain-description">Description (Optional)</label>
                      <input
                        id="domain-description"
                        type="text"
                        placeholder="Short description of this domain"
                        value={domainDescription}
                        onChange={(e) => setDomainDescription(e.target.value)}
                        maxLength={250}
                      />
                    </div>
                  </div>

                  <div className="domain-form-actions">
                    <button
                      className="domain-submit-button"
                      type="submit"
                      disabled={domainSaving}
                    >
                      {domainSaving
                        ? "Saving..."
                        : editingDomainId
                          ? "Update Domain"
                          : "＋ Add Domain"}
                    </button>

                    {editingDomainId && (
                      <button
                        type="button"
                        className="domain-cancel-button"
                        onClick={resetDomainForm}
                        disabled={domainSaving}
                      >
                        Cancel Editing
                      </button>
                    )}
                  </div>

                  {domainMessage && <p className="create-teacher-success">{domainMessage}</p>}
                  {domainError && <p className="create-teacher-error">{domainError}</p>}
                </form>

                <div className="task-filters teacher-task-filters">
                  <input
                    type="text"
                    placeholder="Search domains..."
                    value={domainSearch}
                    onChange={(e) => setDomainSearch(e.target.value)}
                  />
                </div>

                {domains.filter((domain) => domain.name?.toLowerCase().includes(domainSearch.toLowerCase().trim())).length === 0 ? (
                  <div className="task-empty">
                    <h3>No domains found</h3>
                    <p>Add a new learning domain using the form above.</p>
                  </div>
                ) : (
                  <div className="task-grid">
                    {domains
                      .filter((domain) => domain.name?.toLowerCase().includes(domainSearch.toLowerCase().trim()))
                      .map((domain) => (
                        <article className="task-card available-task-card" key={domain._id}>
                          <div className="available-task-header">
                            <span className="task-level beginner">LEARNING DOMAIN</span>
                          </div>
                          <h3>{domain.name}</h3>
                          <p className="task-description">{domain.description || "No description provided."}</p>
                          <div className="user-action-buttons">
                            <button type="button" className="view-user-button" onClick={() => handleEditDomain(domain)} disabled={domainDeletingId === domain._id}>
                              Edit Domain
                            </button>
                            <button type="button" className="delete-user-button" onClick={() => handleDeleteDomain(domain)} disabled={domainDeletingId === domain._id}>
                              {domainDeletingId === domain._id ? "Deleting..." : "Delete Domain"}
                            </button>
                          </div>
                        </article>
                      ))}
                  </div>
                )}
              </section>
            )}

            {role === "admin" && (
              <section
                className="user-management-section"
                id="manage-admin-tasks"
              >
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">TASK MANAGEMENT</span>
                    <h2>Manage Tasks</h2>
                    <p>
                      Monitor all learning tasks created by teachers in your institute.
                    </p>
                  </div>

                  <span className="task-count">
                    {filteredAdminTasks.length} Tasks
                  </span>
                </div>

                <div className="task-filters teacher-task-filters">
                  <input
                    type="text"
                    placeholder="Search tasks by title..."
                    value={adminTaskSearch}
                    onChange={(e) => setAdminTaskSearch(e.target.value)}
                  />

                  <select
                    value={adminTaskDomainFilter}
                    onChange={(e) => setAdminTaskDomainFilter(e.target.value)}
                  >
                    <option value="all">All Domains</option>
                    {domains.map((domain) => (
                      <option key={domain._id} value={domain.name}>
                        {domain.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={adminTaskLevelFilter}
                    onChange={(e) => setAdminTaskLevelFilter(e.target.value)}
                  >
                    <option value="all">All Difficulty Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                {loading && (
                  <p className="task-message">Loading all tasks...</p>
                )}

                {taskError && (
                  <p className="task-error">{taskError}</p>
                )}

                {!loading && filteredAdminTasks.length === 0 && (
                  <div className="task-empty">
                    <h3>
                      {tasks.length === 0
                        ? "No tasks created yet"
                        : "No matching tasks found"}
                    </h3>
                    <p>
                      {tasks.length === 0
                        ? "Tasks created by teachers will appear here."
                        : "Try changing your search or filters."}
                    </p>
                  </div>
                )}

                {!loading && filteredAdminTasks.length > 0 && (
                  <div className="task-grid">
                    {filteredAdminTasks.map((task) => (
                      <article
                        className="task-card available-task-card"
                        key={task._id}
                      >
                        <div className="available-task-header">
                          <span className={`task-level ${task.level}`}>
                            {task.level}
                          </span>

                          <span className="available-task-domain">
                            {task.domain?.name || "General"}
                          </span>
                        </div>

                        <h3>{task.title}</h3>

                        <p className="task-description">
                          {task.description}
                        </p>

                        <div className="task-meta">
                          <span>
                            Teacher: {task.teacher?.name || "Unknown"}
                          </span>

                          <span>
                            Deadline: {formatDate(task.deadline)}
                          </span>
                        </div>

                        <div className="user-action-buttons">
                          <button
                            type="button"
                            className="view-user-button"
                            onClick={() =>
                              setSelectedAdminTask(
                                selectedAdminTask?._id === task._id ? null : task
                              )
                            }
                            disabled={adminTaskDeletingId === task._id}
                          >
                            {selectedAdminTask?._id === task._id
                              ? "Hide Details"
                              : "View Details"}
                          </button>

                          <button
                            type="button"
                            className="delete-user-button"
                            onClick={() => handleAdminDeleteTask(task._id)}
                            disabled={adminTaskDeletingId === task._id}
                          >
                            {adminTaskDeletingId === task._id
                              ? "Deleting..."
                              : "Delete Task"}
                          </button>
                        </div>

                        {selectedAdminTask && (
                          <>
                            <div
                              className="admin-task-modal-overlay"
                              onClick={() => setSelectedAdminTask(null)}
                            />

                            <div className="admin-task-details-popup">
                              <div className="section-heading">
                                <h3>Task Details</h3>

                                <button
                                  type="button"
                                  onClick={() => setSelectedAdminTask(null)}
                                >
                                  ✕
                                </button>
                              </div>

                              <p><strong>Title:</strong> {selectedAdminTask.title}</p>

                              <p><strong>Description:</strong> {selectedAdminTask.description}</p>

                              <p>
                                <strong>Teacher:</strong>{" "}
                                {selectedAdminTask.teacher?.name || "Unknown"}
                              </p>

                              <p>
                                <strong>Teacher Email:</strong>{" "}
                                {selectedAdminTask.teacher?.email || "Not available"}
                              </p>

                              <p>
                                <strong>Domain:</strong>{" "}
                                {selectedAdminTask.domain?.name || "General"}
                              </p>

                              <p><strong>Difficulty:</strong> {selectedAdminTask.level}</p>

                              <p>
                                <strong>Deadline:</strong>{" "}
                                {formatDate(selectedAdminTask.deadline)}
                              </p>

                              <p>
                                <strong>Created:</strong>{" "}
                                {formatDate(selectedAdminTask.createdAt)}
                              </p>
                            </div>
                          </>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {role === "admin" && deleteMessage && (
              <p className="user-delete-message success">{deleteMessage}</p>
            )}
            {role === "admin" && deleteError && (
              <p className="user-delete-message error">{deleteError}</p>
            )}
            {role === "admin" && statusMessage && (
              <p className="user-delete-message success">{statusMessage}</p>
            )}
            {role === "admin" && statusError && (
              <p className="user-delete-message error">{statusError}</p>
            )}

            {role === "admin" && deleteTarget && (
              <div
                className="user-details-overlay"
                onClick={() => !deleteLoading && setDeleteTarget(null)}
              >
                <div
                  className="delete-confirm-modal"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="delete-confirm-icon">!</div>
                  <h2>Delete User Account?</h2>
                  <p>
                    Are you sure you want to delete <strong>{deleteTarget.name}</strong>'s
                    {" "}{deleteTarget.role} account? This action cannot be undone.
                  </p>
                  <div className="delete-confirm-user">
                    <strong>{deleteTarget.name}</strong>
                    <span>{deleteTarget.email}</span>
                    <small>{deleteTarget.role}</small>
                  </div>
                  <div className="delete-confirm-actions">
                    <button
                      type="button"
                      className="cancel-delete-button"
                      onClick={() => setDeleteTarget(null)}
                      disabled={deleteLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="confirm-delete-button"
                      onClick={handleDeleteUser}
                      disabled={deleteLoading}
                    >
                      {deleteLoading ? "Deleting..." : "Yes, Delete Account"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {(role === "teacher" || role === "admin") && (
              <section className="student-tasks" id="submissions">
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
                    >
                      <option value="all">All Submissions</option>
                      <option value="pending">Pending Review</option>
                      <option value="reviewed">Reviewed</option>
                    </select>
                  </div>
                </div>

                {reviewLoading && <p className="task-message">Loading submissions...</p>}
                {reviewError && <p className="task-error">{reviewError}</p>}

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
                            className={`task-card submission-card ${submission.status === "reviewed" ? "submission-reviewed" : "submission-pending"
                              }`}
                            key={submission._id}
                          >
                            <div className="submission-card-header">
                              <div className="submission-status-info">
                                <span className={`submission-status-badge ${submission.status}`}>
                                  <span className="status-dot"></span>
                                  {submission.status === "reviewed" ? "Reviewed" : "Pending Review"}
                                </span>
                                <span className="submission-level">
                                  {getSubmissionTaskLevel(submission)}
                                </span>
                              </div>

                              <span className="submission-date">
                                {formatDate(submission.submittedAt || submission.createdAt)}
                              </span>
                            </div>

                            <div className="submission-card-title">
                              <h3>{getSubmissionTaskTitle(submission)}</h3>

                              <p>
                                {isDeletedTaskSubmission(submission)
                                  ? "Deleted Task · Previous Submission"
                                  : "Student Task Submission"}
                              </p>

                              <p>
                                Domain: {getSubmissionTaskDomain(submission)}
                              </p>
                            </div>

                            <div className="submission-student-info">
                              <div className="submission-student-avatar">
                                {(submission.student?.name || "U").charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <strong>{submission.student?.name || "Unknown Student"}</strong>
                                <span>{submission.student?.email || "Email not available"}</span>
                              </div>
                            </div>

                            {submission.answer && (
                              <div className="task-detail-panel">
                                <h4>Student Answer</h4>
                                <p>{submission.answer}</p>
                              </div>
                            )}

                            {submission.file && (
                              <div className="submission-file-info">
                                <span>📎</span>

                                <div>
                                  <strong>Uploaded File</strong>

                                  <p>{submission.file.split(/[\\/]/).pop()}</p>

                                  <div className="submission-file-actions">
                                    <a
                                      href={`${API_BASE_URL}/uploads/${encodeURIComponent(
                                        submission.file.split(/[\\/]/).pop()
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="submission-file-link"
                                    >
                                      View File
                                    </a>

                                    <a
                                      href={`${API_BASE_URL}/uploads/${encodeURIComponent(
                                        submission.file.split(/[\\/]/).pop()
                                      )}`}
                                      download
                                      className="submission-file-link"
                                    >
                                      Download
                                    </a>
                                  </div>
                                </div>
                              </div>
                            )}

                            {submission.status === "reviewed" && (
                              <div className="submission-marks">
                                <span>Teacher Marks</span>
                                <strong>{submission.marks}/100</strong>
                              </div>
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
                                  <p className="submission-message">{reviewMessage}</p>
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

            {role === "student" && (
              <section className="student-tasks" id="progress">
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
                      "--progress-value": `${tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0
                        }%`,
                    }}
                    role="img"
                    aria-label={`${completedTasks} of ${tasks.length} tasks submitted`}
                  >
                    <span>
                      {tasks.length > 0
                        ? Math.round((completedTasks / tasks.length) * 100)
                        : 0}
                      %
                    </span>
                  </div>
                </div>

                <div className="task-grid progress-stats-grid">
                  <article className="task-card progress-stat-card stat-blue">
                    <div className="stat-card-top">
                      <span className="stat-icon">📚</span>
                      <span className="stat-label">TOTAL TASKS</span>
                    </div>
                    <h2>{tasks.length}</h2>
                    <p>All assigned learning tasks</p>
                  </article>

                  <article className="task-card progress-stat-card stat-green">
                    <div className="stat-card-top">
                      <span className="stat-icon">✓</span>
                      <span className="stat-label">SUBMITTED</span>
                    </div>
                    <h2>{completedTasks}</h2>
                    <p>Tasks submitted successfully</p>
                  </article>

                  <article className="task-card progress-stat-card stat-orange">
                    <div className="stat-card-top">
                      <span className="stat-icon">◷</span>
                      <span className="stat-label">PENDING</span>
                    </div>
                    <h2>{pendingTasks}</h2>
                    <p>Tasks waiting for submission</p>
                  </article>

                  <article className="task-card progress-stat-card stat-purple">
                    <div className="stat-card-top">
                      <span className="stat-icon">★</span>
                      <span className="stat-label">REVIEWED</span>
                    </div>
                    <h2>{reviewedTasks}</h2>
                    <p>Tasks reviewed by teacher</p>
                  </article>

                  <article className="task-card progress-stat-card stat-cyan">
                    <div className="stat-card-top">
                      <span className="stat-icon">🏆</span>
                      <span className="stat-label">AVERAGE MARKS</span>
                    </div>
                    <h2>{reviewedTasks > 0 ? `${averageMarks}/100` : "—"}</h2>
                    <p>Your average reviewed score</p>
                  </article>
                </div>

                <div className="task-grid progress-stats-grid">
                  <article className="task-card progress-stat-card stat-blue">
                    <div className="stat-card-top">
                      <span className="stat-icon">📝</span>
                      <span className="stat-label">QUIZZES ATTEMPTED</span>
                    </div>
                    <h2>{quizzesAttempted}</h2>
                    <p>Total completed quiz attempts</p>
                  </article>

                  <article className="task-card progress-stat-card stat-green">
                    <div className="stat-card-top">
                      <span className="stat-icon">📊</span>
                      <span className="stat-label">AVERAGE QUIZ SCORE</span>
                    </div>
                    <h2>{quizzesAttempted > 0 ? `${averageQuizScore}%` : "—"}</h2>
                    <p>Your average quiz performance</p>
                  </article>

                  <article className="task-card progress-stat-card stat-purple">
                    <div className="stat-card-top">
                      <span className="stat-icon">🏆</span>
                      <span className="stat-label">HIGHEST QUIZ SCORE</span>
                    </div>
                    <h2>{quizzesAttempted > 0 ? `${highestQuizScore}%` : "—"}</h2>
                    <p>Your best quiz performance</p>
                  </article>
                </div>

                <div className="task-card">
                  <h3>Level-wise Progress</h3>
                  {levelProgress.map((item) => (
                    <div className="task-meta" key={item.level}>
                      <strong>
                        {item.level.charAt(0).toUpperCase() + item.level.slice(1)}
                      </strong>
                      <span>{item.submitted}/{item.total} submitted</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {["student"].includes(role) && (
              <section id="quizzes" className="quiz-dashboard-section">
                <Quizzes embedded />
              </section>
            )}

            {role === "student" && (
  <section className="student-tasks achievements-section" id="achievements">
    <div className="tasks-heading achievements-heading">
      <div>
        <span className="eyebrow">YOUR MILESTONES</span>
        <h2>Achievements &amp; Badges</h2>
        <p>Celebrate your learning journey and unlock new milestones.</p>
      </div>
      <span className="task-count">
        {studentBadges.filter((badge) => badge.earned).length} / {studentBadges.length} Earned
      </span>
    </div>

    {badgesLoading ? (
      <div className="task-empty">
        <p>Loading your achievements...</p>
      </div>
    ) : badgesError ? (
      <div className="task-empty">
        <h3>Unable to load achievements</h3>
        <p>{badgesError}</p>
        <button type="button" className="task-details-button" onClick={fetchStudentBadges}>
          Try Again
        </button>
      </div>
    ) : (
      <>
        <section className="learning-streak-panel" aria-label="Daily learning streak">
          <div className="learning-streak-main">
            <div className="learning-streak-symbol">🔥</div>
            <div className="learning-streak-copy">
              <span className="learning-streak-eyebrow">YOUR DAILY STREAK</span>
              <div className="learning-streak-number">
                {currentLearningStreak} <span>{currentLearningStreak === 1 ? "day" : "days"}</span>
              </div>
              <p>
                {currentLearningStreak > 0
                  ? "Great work! Keep your learning momentum going."
                  : "Complete a task or quiz today to start your streak."}
              </p>
            </div>
          </div>

          <div className="learning-streak-side">
            <div className="learning-streak-best">
              <span>🏅</span>
              <div>
                <strong>{longestLearningStreak} days</strong>
                <small>Longest streak</small>
              </div>
            </div>
            <div className="learning-week">
              <div className="learning-week-heading">
                <strong>This week</strong>
                <span>{weeklyLearningDays.filter((day) => day.isActive).length}/7 active</span>
              </div>
              <div className="learning-week-days">
                {weeklyLearningDays.map((day, index) => (
                  <div className="learning-week-day" key={`${day.dateKey}-${index}`}>
                    <span className={`learning-week-dot ${day.isActive ? "active" : ""} ${day.isToday ? "today" : ""}`}>
                      {day.isActive ? "✓" : ""}
                    </span>
                    <small>{day.label}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="task-grid progress-stats-grid achievements-stats">
          <article className="task-card progress-stat-card stat-green">
            <div className="stat-card-top">
              <span className="stat-icon">🏆</span>
              <span className="stat-label">BADGES EARNED</span>
            </div>
            <h2>{studentBadges.filter((badge) => badge.earned).length}</h2>
            <p>Achievements unlocked</p>
          </article>

          <article className="task-card progress-stat-card stat-blue">
            <div className="stat-card-top">
              <span className="stat-icon">🎯</span>
              <span className="stat-label">BADGES LOCKED</span>
            </div>
            <h2>{studentBadges.filter((badge) => !badge.earned).length}</h2>
            <p>Milestones waiting to be unlocked</p>
          </article>
        </div>

        <div className="achievements-subheading">
          <div>
            <span className="eyebrow">YOUR COLLECTION</span>
            <h3>Badges &amp; Milestones</h3>
          </div>
          <span>{studentBadges.filter((badge) => badge.earned).length} unlocked</span>
        </div>

        {studentBadges.length === 0 ? (
          <div className="task-empty">
            <h3>No achievements available</h3>
            <p>Your badges will appear here as you make progress.</p>
          </div>
        ) : (
          <div className="task-grid achievements-grid">
            {studentBadges.map((badge) => (
              <article
                className={`task-card achievement-card ${badge.earned ? "achievement-earned" : "achievement-locked"}`}
                key={badge.badgeId}
              >
                <div className="achievement-card-top">
                  <span className={`achievement-status ${badge.earned ? "earned" : "locked"}`}>
                    <span className="status-dot"></span>
                    {badge.earned ? "Earned" : "In Progress"}
                  </span>
                  <span className="achievement-lock">
                    {badge.earned ? "✓" : "🔒"}
                  </span>
                </div>

                <div className="achievement-main">
                  <div className={`achievement-icon ${badge.earned ? "unlocked" : "locked"}`}>
                    {badge.icon}
                  </div>
                  <div className="achievement-info">
                    <h3>{badge.name}</h3>
                    <p>{badge.description}</p>
                  </div>
                </div>

                {badge.earned && badge.earnedAt ? (
                  <div className="achievement-earned-date">
                    <span>✓</span>
                    Earned on {formatDate(badge.earnedAt)}
                  </div>
                ) : (
                  <div className="achievement-progress">
                    <div className="achievement-progress-info">
                      <span>Progress</span>
                      <strong>{badge.currentProgress ?? 0} / {badge.target ?? 1}</strong>
                    </div>
                    <div
                      className="achievement-progress-track"
                      role="progressbar"
                      aria-label={`${badge.name} progress`}
                      aria-valuemin={0}
                      aria-valuemax={badge.target ?? 1}
                      aria-valuenow={badge.currentProgress ?? 0}
                    >
                      <div
                        className="achievement-progress-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, badge.progressPercent ?? (
                              ((badge.currentProgress ?? 0) / (badge.target || 1)) * 100
                            ))
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="achievement-remaining">
                      {Math.max(0, (badge.target ?? 1) - (badge.currentProgress ?? 0))} more to unlock
                    </span>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </>
    )}
  </section>
)}

            {role === "student" && (
              <section className="student-tasks" id="tasks">
                <div className="tasks-heading">
                  <div>
                    <span className="eyebrow">LEARNING CENTER</span>
                    <h2>Available Tasks</h2>
                    <p>Choose a task and improve your IT skills.</p>
                  </div>
                  <span className="task-count">{filteredTasks.length} Tasks</span>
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

                {loading && <p className="task-message">Loading tasks...</p>}
                {error && <p className="task-error">{error}</p>}

                {!loading && !error && filteredTasks.length === 0 && (
                  <div className="task-empty">
                    <h3>No tasks available</h3>
                    <p>There are no tasks matching your selected filters.</p>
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
                        <article
                          className={`task-card available-task-card ${taskSubmission ? "has-submission" : ""
                            }`}
                          key={task._id}
                        >
                          <div className="available-task-header">
                            <span className={`task-level ${task.level}`}>
                              {task.level}
                            </span>

                            <span className="available-task-domain">
                              {task.domain?.name || "General"}
                            </span>
                          </div>
                          <h3>{task.title}</h3>
                          <p className="task-description">{task.description}</p>

                          <div className="task-meta">
                            <span>Teacher: {task.teacher?.name || "Not specified"}</span>
                            <span>Deadline: {formatDate(task.deadline)}</span>
                          </div>

                          {taskSubmission && (
                            <div className="task-detail-panel">
                              <h4>Your Submission</h4>
                              <p>
                                <strong>Status:</strong>{" "}
                                <span className={`task-level ${taskSubmission.status}`}>
                                  {taskSubmission.status === "reviewed"
                                    ? "Reviewed"
                                    : "Pending Review"}
                                </span>
                              </p>

                              {taskSubmission.status === "reviewed" ? (
                                <>
                                  <p><strong>Marks:</strong> {taskSubmission.marks}/100</p>
                                  <p><strong>Teacher Feedback:</strong></p>
                                  <p>{taskSubmission.feedback || "No feedback provided."}</p>
                                </>
                              ) : (
                                <p>Your submission is waiting for teacher review.</p>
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
                              <div className="task-detail-heading">
                                <div>
                                  <span className="task-detail-eyebrow">TASK INFORMATION</span>
                                  <h4>Task Overview</h4>
                                </div>
                                <span className="task-detail-icon">📘</span>
                              </div>

                              <div className="task-detail-description">
                                <h5>About this Task</h5>
                                <p>{task.description}</p>
                              </div>

                              <div className="task-detail-info-grid">
                                <div className="task-info-item">
                                  <span>📚 Domain</span>
                                  <strong>{task.domain?.name || "General"}</strong>
                                </div>
                                <div className="task-info-item">
                                  <span>⚡ Difficulty</span>
                                  <strong>{task.level}</strong>
                                </div>
                                <div className="task-info-item">
                                  <span>📅 Deadline</span>
                                  <strong>{formatDate(task.deadline)}</strong>
                                </div>
                                <div className="task-info-item">
                                  <span>👨‍🏫 Assigned By</span>
                                  <strong>{task.teacher?.name || "Not specified"}</strong>
                                </div>
                              </div>

                              <div className="submission-form">
                                <div className="submission-form-heading">
                                  <div>
                                    <span className="task-detail-eyebrow">YOUR WORK</span>
                                    <h4>Submit Your Task</h4>
                                    <p>Write your answer or upload your project file.</p>
                                  </div>
                                  <span className="submission-form-icon">📤</span>
                                </div>

                                <label>Your Answer</label>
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

                                {selectedFile && (
                                  <p className="selected-file-name">
                                    📎 Selected: {selectedFile.name}
                                  </p>
                                )}

                                <button
                                  className="task-details-button"
                                  onClick={() => handleSubmission(task._id)}
                                  disabled={submitting}
                                >
                                  {submitting ? "Submitting..." : "Submit Task →"}
                                </button>

                                {submissionMessage && (
                                  <p className="submission-message">{submissionMessage}</p>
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

            {role === "student" && (
              <section className="student-tasks" id="records">
                <div className="section-heading" style={{ marginTop: "35px" }}>
                  <div>
                    <span className="section-eyebrow">YOUR RECORDS</span>
                    <h2>Submission History</h2>
                    <p>View your previous submissions, marks and teacher feedback.</p>
                  </div>

                  <div className="user-action-buttons">
                    <span className="task-count">
                      {visibleHistorySubmissions.length} Submissions
                    </span>
                    <span className="task-count">
                      {visibleQuizAttempts.length} Quiz Attempts
                    </span>
                    <button
                      type="button"
                      className="delete-user-button"
                      disabled={
                        clearingHistory ||
                        (visibleHistorySubmissions.length === 0 &&
                          visibleQuizAttempts.length === 0)
                      }
                      onClick={async () => {
                        const confirmed = window.confirm(
                          "Clear both Submission History and Quiz Attempt History from your view? Your original submissions, quiz attempts, marks, feedback, answer reviews and uploaded files will not be deleted. Admin and Teacher will still be able to access the original records."
                        );

                        if (!confirmed || clearingHistory) return;

                        setClearingHistory(true);
                        try {
                          const response = await fetch(
                            `${API_BASE_URL}/api/submissions/history`,
                            {
                              method: "DELETE",
                              headers: {
                                Authorization: `Bearer ${token}`,
                              },
                            }
                          );

                          const result = await response.json();

                          if (!response.ok) {
                            throw new Error(
                              result.message || "Failed to clear history."
                            );
                          }

                          setSubmissions((previous) =>
                            previous.map((submission) => ({
                              ...submission,
                              hiddenFromStudent: true,
                            }))
                          );
                          setQuizAttempts((previous) =>
                            previous.map((attempt) => ({
                              ...attempt,
                              hiddenFromStudent: true,
                            }))
                          );
                          setHistoryClearedInSession(true);
                          showToast(
                            result.message ||
                            "Submission History and Quiz Attempt History cleared from your view.",
                            "success"
                          );
                        } catch (error) {
                          showToast(
                            error.message || "Failed to clear history.",
                            "error"
                          );
                        } finally {
                          setClearingHistory(false);
                        }
                      }}
                    >
                      {clearingHistory ? "Clearing..." : "Clear History"}
                    </button>
                  </div>
                </div>

                <div className="section-heading" style={{ marginTop: "30px" }}>
                  <div>
                    <span className="section-eyebrow">QUIZ RECORDS</span>
                    <h2>Quiz Attempt History</h2>
                    <p>View your previous quiz attempts, scores and results.</p>
                  </div>
                  <span className="task-count">
                    {visibleQuizAttempts.length} Attempts
                  </span>
                </div>

                {quizAttemptsLoading ? (
                  <div className="task-empty">
                    <p>Loading quiz history...</p>
                  </div>
                ) : quizAttemptsError ? (
                  <div className="task-empty">
                    <h3>Unable to load quiz history</h3>
                    <p>{quizAttemptsError}</p>
                  </div>
                ) : visibleQuizAttempts.length === 0 ? (
                  <div className="task-empty">
                    <h3>
                      {historyClearedInSession
                        ? "Quiz history cleared"
                        : "No quiz attempts yet"}
                    </h3>
                    <p>
                      {historyClearedInSession
                        ? "Your previous quiz attempts are hidden from your view. Original results and answer reviews remain available to Admin and Teacher."
                        : "Your completed quiz attempts will appear here."}
                    </p>
                  </div>
                ) : (
                  <div className="task-grid">
                    {visibleQuizAttempts.map((attempt) => (
                      <article
                        className="task-card submission-card submission-reviewed"
                        key={attempt._id}
                      >
                        <div className="submission-card-header">
                          <span className="submission-status-badge reviewed">
                            <span className="status-dot"></span>
                            Completed
                          </span>
                          <span className="submission-date">
                            {formatDate(attempt.submittedAt || attempt.createdAt)}
                          </span>
                        </div>

                        <div className="submission-card-title">
                          <h3>{attempt.quiz?.title || "Quiz"}</h3>
                          <p>Quiz Attempt</p>
                        </div>

                        <div className="task-meta">
                          <span>Domain: {attempt.quiz?.domain?.name || "Not available"}</span>
                          <span>
                            Difficulty: {attempt.quiz?.difficulty || "Not available"}
                          </span>
                        </div>

                        <div className="task-detail-panel">
                          <h4>Your Result</h4>
                          <p>
                            <strong>Marks:</strong> {attempt.obtainedMarks ?? 0}/
                            {attempt.totalMarks ?? 0}
                          </p>
                          <p>
                            <strong>Percentage:</strong> {attempt.percentage ?? 0}%
                          </p>
                        </div>

                        {attempt.answerReview?.length > 0 ? (
                          <div className="task-detail-panel">
                            <h4>Answer Review</h4>
                            {attempt.answerReview.map((answer, index) => (
                              <div key={index}>
                                <p>
                                  <strong>
                                    Q{index + 1}. {answer.questionText}
                                  </strong>
                                </p>
                                <p>
                                  Your answer:{" "}
                                  {answer.selectedOption >= 0
                                    ? answer.options?.[answer.selectedOption]
                                    : "Not answered"}
                                </p>
                                <p>
                                  Correct answer:{" "}
                                  {answer.options?.[answer.correctAnswer] ||
                                    "Not available"}
                                </p>
                                <p>
                                  {answer.isCorrect ? "Correct" : "Incorrect"} ·{" "}
                                  {answer.obtainedMarks ?? 0}/{answer.marks ?? 0} marks
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="submission-message">
                            Detailed answer review is unavailable for this attempt.
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}

                <div className="section-heading" style={{ marginTop: "35px" }}>
                  <div>
                    <span className="section-eyebrow">Task Records</span>
                    <h2>Task Submissions</h2>
                    <p>View your previous submissions, marks and teacher feedback.</p>
                  </div>
                </div>

                {visibleHistorySubmissions.length === 0 ? (
                  <div className="task-empty">
                    <h3>
                      {historyClearedInSession
                        ? "Submission history cleared"
                        : "No submission history yet"}
                    </h3>
                    <p>
                      {historyClearedInSession
                        ? "Your previous submissions are hidden from your view. Original submissions, marks, feedback and uploaded files remain unchanged and can still be accessed by Admin and Teacher."
                        : "Your submitted tasks will appear here."}
                    </p>
                  </div>
                ) : (
                  <div className="task-grid">
                    {visibleHistorySubmissions.map((submission) => (
                      <article
                        className={`task-card submission-card ${submission.status === "reviewed"
                          ? "submission-reviewed"
                          : "submission-pending"
                          }`}
                        key={submission._id}
                      >
                        <div className="submission-card-header">
                          <div className="submission-status-info">
                            <span
                              className={`submission-status-badge ${submission.status}`}
                            >
                              <span className="status-dot"></span>
                              {submission.status === "reviewed"
                                ? "Reviewed"
                                : "Pending Review"}
                            </span>

                            <span className="submission-level">
                              {getSubmissionTaskLevel(submission)}
                            </span>
                          </div>

                          <span className="submission-date">
                            {formatDate(
                              submission.submittedAt || submission.createdAt
                            )}
                          </span>
                        </div>

                        <div className="submission-card-title">
                          <h3>{getSubmissionTaskTitle(submission)}</h3>

                          <p>
                            {isDeletedTaskSubmission(submission)
                              ? "Deleted Task · Historical Record"
                              : "Task Submission"}
                          </p>
                        </div>

                        <div className="task-meta">
                          <span>Domain: {getSubmissionTaskDomain(submission)}</span>
                          <span>
                            Deadline:{" "}
                            {formatDate(
                              submission.task?.deadline ||
                              submission.taskSnapshot?.deadline
                            )}
                          </span>
                        </div>

                        <div className="task-detail-panel">
                          <h4>Task Description</h4>
                          <p>{getSubmissionTaskDescription(submission)}</p>
                        </div>

                        {submission.answer && (
                          <div className="task-detail-panel">
                            <h4>Your Submitted Answer</h4>
                            <p>{submission.answer}</p>
                          </div>
                        )}

                        {submission.file && (
                          <div className="submission-file-info">
                            <span>📎</span>

                            <div>
                              <strong>Uploaded File</strong>

                              <p>{submission.file.split(/[\\/]/).pop()}</p>

                              <div className="submission-file-actions">
                                <a
                                  href={`${API_BASE_URL}/uploads/${encodeURIComponent(
                                    submission.file.split(/[\\/]/).pop()
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="submission-file-link"
                                >
                                  View File
                                </a>

                                <a
                                  href={`${API_BASE_URL}/uploads/${encodeURIComponent(
                                    submission.file.split(/[\\/]/).pop()
                                  )}`}
                                  download
                                  className="submission-file-link"
                                >
                                  Download
                                </a>
                              </div>
                            </div>
                          </div>
                        )}

                        {submission.status === "reviewed" ? (
                          <div className="task-detail-panel">
                            <h4>Teacher Review</h4>

                            <p>
                              <strong>Marks:</strong> {submission.marks}/100
                            </p>

                            <p>
                              <strong>Feedback:</strong>
                            </p>

                            <p>
                              {submission.feedback || "No feedback provided."}
                            </p>
                          </div>
                        ) : (
                          <p className="submission-message">
                            Waiting for teacher review.
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            <footer className="dashboard-footer">
              LearnHub LMS <span>·</span> Learning Management System
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
