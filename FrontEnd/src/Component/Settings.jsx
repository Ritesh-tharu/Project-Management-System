// Frontend/src/Component/Settings.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  User,
  Mail,
  Phone,
  Lock,
  Moon,
  Sun,
  Bell,
  Camera,
  MapPin,
  Calendar,
  Briefcase,
  Shield,
  Save,
} from "lucide-react";
import "./Settings.css";

const Settings = () => {
  const [user, setUser] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    dateOfBirth: "",
    location: "",
    jobTitle: "",
    bio: "",
    profilePhoto: "",
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true",
  );
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    taskUpdates: true,
  });
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser({
        name: parsedUser.name || "",
        email: parsedUser.email || "",
        phoneNumber: parsedUser.phoneNumber || "",
        dateOfBirth: parsedUser.dateOfBirth || "",
        location: parsedUser.location || "",
        jobTitle: parsedUser.jobTitle || "",
        bio: parsedUser.bio || "",
        profilePhoto: parsedUser.profilePhoto || "",
      });
      if (parsedUser.profilePhoto) {
        setPhotoPreview(
          `http://localhost:5000${parsedUser.profilePhoto.startsWith("/") ? "" : "/"}${parsedUser.profilePhoto}`,
        );
      }
    }
  }, []);

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", user.name);
      formData.append("email", user.email);
      formData.append("phoneNumber", user.phoneNumber);
      formData.append("dateOfBirth", user.dateOfBirth);
      formData.append("location", user.location);
      formData.append("jobTitle", user.jobTitle);
      formData.append("bio", user.bio);

      if (photoFile) {
        formData.append("profilePhoto", photoFile);
      }

      const res = await axios.put(
        "http://localhost:5000/api/auth/update-profile",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      localStorage.setItem("user", JSON.stringify(res.data));

      // Update photo preview with new photo
      if (res.data.profilePhoto) {
        setPhotoPreview(
          `http://localhost:5000${res.data.profilePhoto.startsWith("/") ? "" : "/"}${res.data.profilePhoto}`,
        );
      }

      alert("Profile updated successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwords.newPassword !== passwords.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    if (passwords.newPassword.length < 6) {
      alert("Password must be at least 6 characters!");
      return;
    }

    setLoading(true);

    try {
      await axios.put(
        "http://localhost:5000/api/auth/change-password",
        {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      alert("Password changed successfully!");
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      alert(error.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = (e) => {
    e.target.style.display = "none";
    const parent = e.target.parentElement;
    if (parent) {
      parent.innerHTML = `<div class="photo-placeholder"><User size={48} /></div>`;
    }
  };

  return (
    <div className="settings-container">
      <h2 className="settings-title">Settings</h2>

      <div className="settings-layout">
        {/* SIDEBAR TABS */}
        <div className="settings-sidebar">
          <div
            className={`settings-tab ${activeTab === "profile" ? "active" : ""}`}
            onClick={() => setActiveTab("profile")}
          >
            <User size={18} />
            Profile
          </div>
          <div
            className={`settings-tab ${activeTab === "security" ? "active" : ""}`}
            onClick={() => setActiveTab("security")}
          >
            <Lock size={18} />
            Security
          </div>
          <div
            className={`settings-tab ${activeTab === "appearance" ? "active" : ""}`}
            onClick={() => setActiveTab("appearance")}
          >
            <Moon size={18} />
            Appearance
          </div>
          <div
            className={`settings-tab ${activeTab === "notifications" ? "active" : ""}`}
            onClick={() => setActiveTab("notifications")}
          >
            <Bell size={18} />
            Notifications
          </div>
        </div>

        {/* CONTENT AREA */}
        <div className="settings-content">
          {/* PROFILE TAB */}
          {activeTab === "profile" && (
            <div className="settings-section">
              <h3>Profile Information</h3>
              <form onSubmit={handleProfileUpdate}>
                {/* PROFILE PHOTO */}
                <div className="photo-upload-section">
                  <div className="photo-preview">
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Profile"
                        onError={handleImageError}
                      />
                    ) : (
                      <div className="photo-placeholder">
                        <User size={48} />
                      </div>
                    )}
                  </div>
                  <div className="photo-upload-btn">
                    <label htmlFor="photo-input">
                      <Camera size={18} />
                      Upload Photo
                    </label>
                    <input
                      id="photo-input"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      style={{ display: "none" }}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <User size={16} />
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={user.name}
                      onChange={(e) =>
                        setUser({ ...user, name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Mail size={16} />
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={user.email}
                      onChange={(e) =>
                        setUser({ ...user, email: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <Phone size={16} />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={user.phoneNumber}
                      onChange={(e) =>
                        setUser({ ...user, phoneNumber: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Calendar size={16} />
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={user.dateOfBirth}
                      onChange={(e) =>
                        setUser({ ...user, dateOfBirth: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <MapPin size={16} />
                      Location
                    </label>
                    <input
                      type="text"
                      placeholder="City, Country"
                      value={user.location}
                      onChange={(e) =>
                        setUser({ ...user, location: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Briefcase size={16} />
                      Job Title
                    </label>
                    <input
                      type="text"
                      placeholder="Your role"
                      value={user.jobTitle}
                      onChange={(e) =>
                        setUser({ ...user, jobTitle: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>
                    <User size={16} />
                    Bio
                  </label>
                  <textarea
                    rows="4"
                    placeholder="Tell us about yourself..."
                    value={user.bio}
                    onChange={(e) => setUser({ ...user, bio: e.target.value })}
                  />
                </div>

                <button type="submit" className="save-btn" disabled={loading}>
                  <Save size={16} />
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === "security" && (
            <div className="settings-section">
              <h3>Change Password</h3>
              <form onSubmit={handlePasswordChange}>
                <div className="form-group">
                  <label>
                    <Lock size={16} />
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwords.currentPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        currentPassword: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Lock size={16} />
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        newPassword: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Lock size={16} />
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <button type="submit" className="save-btn" disabled={loading}>
                  <Save size={16} />
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </form>
            </div>
          )}

          {/* APPEARANCE TAB */}
          {activeTab === "appearance" && (
            <div className="settings-section">
              <h3>Appearance</h3>
              <div className="appearance-options">
                <div className="option-card">
                  <div className="option-header">
                    <div>
                      {darkMode ? <Moon size={20} /> : <Sun size={20} />}
                      <span>Dark Mode</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={darkMode}
                        onChange={() => setDarkMode(!darkMode)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <p>
                    Enable dark mode for better viewing in low-light
                    environments
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === "notifications" && (
            <div className="settings-section">
              <h3>Notification Preferences</h3>
              <div className="notification-options">
                <div className="option-card">
                  <div className="option-header">
                    <div>
                      <Mail size={20} />
                      <span>Email Notifications</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={notifications.email}
                        onChange={() =>
                          setNotifications({
                            ...notifications,
                            email: !notifications.email,
                          })
                        }
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <p>Receive email updates about your projects and tasks</p>
                </div>

                <div className="option-card">
                  <div className="option-header">
                    <div>
                      <Bell size={20} />
                      <span>Push Notifications</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={notifications.push}
                        onChange={() =>
                          setNotifications({
                            ...notifications,
                            push: !notifications.push,
                          })
                        }
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <p>Get instant notifications on your device</p>
                </div>

                <div className="option-card">
                  <div className="option-header">
                    <div>
                      <Shield size={20} />
                      <span>Task Updates</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={notifications.taskUpdates}
                        onChange={() =>
                          setNotifications({
                            ...notifications,
                            taskUpdates: !notifications.taskUpdates,
                          })
                        }
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <p>Notify when tasks are assigned or updated</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
