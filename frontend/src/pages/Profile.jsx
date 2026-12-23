
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import API_BASE_URL from "../api.js";

const API = API_BASE_URL;

function Profile() {
  const { user, token, login } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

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
      showToast(err.message || "Unable to load profile.", "error");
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
      showToast("Only JPG, PNG and WEBP images are allowed.", "warning");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast("Image must be smaller than 2 MB.", "warning");
      e.target.value = "";
      return;
    }

    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    setSaving(true);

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

        const imageResponse = await fetch(
          `${API}/api/profile/upload-image`,
          {
            method: "PUT",
            headers,
            body: formData,
          }
        );

        const imageData = await imageResponse.json();

        if (!imageResponse.ok) {
          throw new Error(imageData.message);
        }

        updatedUser = { ...updatedUser, ...imageData.user };
        setImage(null);
      }

      login(updatedUser, token);
      setProfile(updatedUser);
      setName(updatedUser.name);

      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }

      setPreview(updatedUser.profileImage || "");

      showToast("Profile updated successfully.", "success");
    } catch (err) {
      showToast(err.message || "Unable to update profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setChangingPassword(true);

    try {
      const response = await fetch(
        `${API}/api/profile/change-password`,
        {
          method: "PUT",
          headers: {
            ...headers,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setCurrentPassword("");
      setNewPassword("");

      showToast(
        "Password changed. Please log in again.",
        "success"
      );
    } catch (err) {
      showToast(err.message || "Unable to change password.", "error");
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <main className="profile-page">
        <div className="profile-loading">Loading your profile...</div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="profile-page">
        <div className="profile-loading">
          <p>Profile unavailable.</p>
          <Link to="/">Back Home</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <div className="profile-layout">

        <header className="profile-topbar">
          <Link className="profile-brand" to="/">
            LearnHub<span>.</span>
          </Link>

          <Link to={`/${profile.role}`} className="profile-back-link">
            ← Back to Dashboard
          </Link>
        </header>

        <section className="profile-content">

          <div className="profile-heading">
            <div>
              <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
              <h1>My Profile</h1>
              <p>
                Manage your personal information and account security.
              </p>
            </div>
            <div className="profile-heading-icon">⚙️</div>
          </div>

          <div className="profile-summary-card">
            <div className="profile-summary-avatar">
              {preview ? (
                <img
                  src={
                    preview.startsWith("blob:")
                      ? preview
                      : `${API}${preview}`
                  }
                  alt="Profile"
                />
              ) : (
                <span>
                  {profile.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
              )}
            </div>

            <div className="profile-summary-info">
              <span className="profile-summary-label">
                YOUR ACCOUNT
              </span>
              <h2>{profile.name}</h2>
              <p>{profile.email}</p>
              <span className="profile-role-badge">
                {profile.role}
              </span>
            </div>
          </div>

          <div className="profile-settings-grid">

            <form
              className="profile-settings-card"
              onSubmit={handleSaveProfile}
            >
              <div className="profile-card-heading">
                <div className="profile-card-icon">👤</div>
                <div>
                  <h2>Personal Information</h2>
                  <p>Update your profile details.</p>
                </div>
              </div>

              <div className="profile-photo-upload">
                <div className="profile-photo-preview">
                  {preview ? (
                    <img
                      src={
                        preview.startsWith("blob:")
                          ? preview
                          : `${API}${preview}`
                      }
                      alt="Profile"
                    />
                  ) : (
                    <span>
                      {profile.name?.charAt(0)?.toUpperCase() || "U"}
                    </span>
                  )}
                </div>

                <div className="profile-photo-details">
                  <strong>Profile Photo</strong>
                  <p>Choose a photo for your account.</p>

                  <label className="profile-upload-button">
                    Change Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={handleImageChange}
                    />
                  </label>

                  <small>JPG, PNG or WEBP · Maximum 2 MB</small>
                </div>
              </div>

              <div className="profile-form-divider" />

              <div className="profile-field">
                <label htmlFor="profile-name">Full Name</label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  readOnly
                />
                <small>Email address cannot be changed.</small>
              </div>

              <div className="profile-field">
                <label>Account Role</label>
                <input
                  type="text"
                  value={profile.role.toUpperCase()}
                  readOnly
                />
              </div>

              <button
                type="submit"
                className="profile-save-button"
                disabled={saving}
              >
                {saving ? "Saving Changes..." : "Save Changes →"}
              </button>
            </form>

            <form
              className="profile-settings-card password-settings-card"
              onSubmit={handleChangePassword}
            >
              <div className="profile-card-heading">
                <div className="profile-card-icon password-icon">
                  🔒
                </div>
                <div>
                  <h2>Change Password</h2>
                  <p>Keep your account secure.</p>
                </div>
              </div>

              <div className="password-security-note">
                <span>🛡️</span>
                <p>
                  Use a strong password with at least 8 characters
                  to protect your account.
                </p>
              </div>

              <div className="profile-field">
                <label htmlFor="current-password">
                  Current Password
                </label>
                <input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="new-password">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <small>Minimum 8 characters.</small>
              </div>

              <button
                type="submit"
                className="profile-password-button"
                disabled={changingPassword}
              >
                {changingPassword
                  ? "Updating..."
                  : "Update Password →"}
              </button>
            </form>

          </div>
        </section>
      </div>
    </main>
  );
}

export default Profile;
