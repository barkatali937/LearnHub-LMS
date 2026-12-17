
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const API = "http://localhost:5000";

function Profile() {
  const { user, token, login } = useAuth();

  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const loadProfile = async () => {
    try {
      const response = await fetch(`${API}/api/profile`, { headers });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setProfile(data.user);
      setName(data.user.name);
      setPreview(data.user.profileImage || "");
    } catch (err) {
      setError(err.message || "Unable to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be smaller than 2 MB.");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setError("");
    setMessage("");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/api/profile`, {
        method: "PUT",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      let updatedUser = { ...user, ...data.user };

      if (image) {
        const formData = new FormData();
        formData.append("profileImage", image);

        const imageResponse = await fetch(`${API}/api/profile/upload-image`, {
          method: "PUT",
          headers,
          body: formData,
        });

        const imageData = await imageResponse.json();
        if (!imageResponse.ok) throw new Error(imageData.message);

        updatedUser = { ...updatedUser, ...imageData.user };
        setImage(null);
      }

      login(updatedUser, token);
      setProfile(updatedUser);
      setPreview(updatedUser.profileImage || "");
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/api/profile/change-password`, {
        method: "PUT",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setCurrentPassword("");
      setNewPassword("");
      setMessage("Password changed. Please log in again.");
    } catch (err) {
      setError(err.message || "Unable to change password.");
    }
  };

  if (loading) return <main className="page"><p>Loading profile...</p></main>;

  if (!profile) {
    return (
      <main className="page">
        <p className="auth-error">{error || "Profile unavailable."}</p>
        <Link to="/">Back Home</Link>
      </main>
    );
  }

  return (
    <main className="page profile-page">
      <nav className="navbar">
        <Link className="brand" to="/">LearnHub<span>.</span></Link>
        <Link to={`/${profile.role}`} className="login-link">
          Back to Dashboard
        </Link>
      </nav>

      <section className="profile-container">
        <div className="profile-heading">
          <div className="eyebrow">ACCOUNT SETTINGS</div>
          <h1>My Profile</h1>
          <p>Manage your personal information and account security.</p>
        </div>

        {message && <p className="auth-success">{message}</p>}
        {error && <p className="auth-error">{error}</p>}

        <form className="profile-card" onSubmit={handleSaveProfile}>
          <h2>Personal Information</h2>

          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {preview ? (
                <img
                  src={preview.startsWith("blob:") ? preview : `${API}${preview}`}
                  alt="Profile"
                />
              ) : (
                <span>{profile.name?.charAt(0)?.toUpperCase()}</span>
              )}
            </div>

            <label className="profile-upload-button">
              Change Photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                hidden
              />
            </label>
            <small>JPG, PNG or WEBP · Maximum 2 MB</small>
          </div>

          <label htmlFor="profile-name">Full Name</label>
          <input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input value={profile.email} readOnly />

          <label>Account Role</label>
          <input value={profile.role.toUpperCase()} readOnly />

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>

        <form className="profile-card" onSubmit={handleChangePassword}>
          <h2>Change Password</h2>

          <label htmlFor="current-password">Current Password</label>
          <input
            id="current-password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />

          <label htmlFor="new-password">New Password</label>
          <input
            id="new-password"
            type="password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <button type="submit">Update Password</button>
        </form>
      </section>
    </main>
  );
}

export default Profile;
