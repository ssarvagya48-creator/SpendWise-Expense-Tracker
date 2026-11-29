import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "./Settings.css";

const API_URL = "http://localhost:5000";

function getToken() {
  return (
    localStorage.getItem("token") ||
    sessionStorage.getItem("token")
  );
}

function getStoredUser() {
  try {
    return (
      JSON.parse(localStorage.getItem("user")) ||
      JSON.parse(sessionStorage.getItem("user")) ||
      {}
    );
  } catch {
    return {};
  }
}

function Settings() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [preferences, setPreferences] = useState({
    currency: "INR",
    theme: "dark",
    date_format: "DD-MM-YYYY",
    notifications: true,
    budget_alerts: true,
    monthly_summary: false,
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const showMessage = (type, text) => {
    setMessage({ type, text });
  };

  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  // Load profile and preferences
  useEffect(() => {
    const loadSettings = async () => {
      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const savedUser = getStoredUser();

        setProfile({
          name: savedUser.name || "",
          email: savedUser.email || "",
        });

        const response = await fetch(`${API_URL}/api/settings`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          handleUnauthorized();
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Settings load nahi ho payi.");
        }

        const savedSettings = data.settings || data;

        setPreferences({
          currency: savedSettings.currency || "INR",
          theme: savedSettings.theme || "dark",
          date_format: savedSettings.date_format || "DD-MM-YYYY",
          notifications: Boolean(savedSettings.notifications),
          budget_alerts: Boolean(savedSettings.budget_alerts),
          monthly_summary: Boolean(savedSettings.monthly_summary),
        });
      } catch (error) {
        showMessage("error", error.message);
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [navigate]);

  // Apply selected theme
  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
  }, [preferences.theme]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePreferenceChange = (e) => {
    const { name, value, type, checked } = e.target;

    setPreferences((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update profile
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!profile.name.trim() || !profile.email.trim()) {
      showMessage("error", "Name aur email dono required hain.");
      return;
    }

    setSavingProfile(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          name: profile.name.trim(),
          email: profile.email.trim(),
        }),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update nahi hua.");
      }

      const updatedUser = data.user || {
        ...getStoredUser(),
        name: profile.name.trim(),
        email: profile.email.trim(),
      };

      if (localStorage.getItem("token")) {
        localStorage.setItem("user", JSON.stringify(updatedUser));
      } else {
        sessionStorage.setItem("user", JSON.stringify(updatedUser));
      }

      setProfile({
        name: updatedUser.name || profile.name,
        email: updatedUser.email || profile.email,
      });

      showMessage("success", "Profile successfully update ho gaya!");
    } catch (error) {
      showMessage("error", error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  // Save application preferences
  const handlePreferencesSave = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setSavingPreferences(true);

    try {
      const response = await fetch(`${API_URL}/api/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(preferences),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Preferences save nahi hui.");
      }

      showMessage("success", "Preferences successfully save ho gayi!");
    } catch (error) {
      showMessage("error", error.message);
    } finally {
      setSavingPreferences(false);
    }
  };

  // Change password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!passwords.currentPassword || !passwords.newPassword) {
      showMessage("error", "Saare password fields fill karo.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      showMessage("error", "New password minimum 8 characters ka hona chahiye.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      showMessage("error", "New password aur confirm password match nahi kar rahe.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password change nahi hua.");
      }

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      showMessage("success", "Password successfully change ho gaya!");
    } catch (error) {
      showMessage("error", error.message);
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    document.documentElement.removeAttribute("data-theme");

    navigate("/login");
  };

  if (loading) {
    return (
      <div className="settings-loading">
        <div className="settings-spinner"></div>
        <p>Loading your settings...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div
        className={`settings-sidebar-container ${
          sidebarOpen ? "sidebar-visible" : ""
        }`}
      >
        <Sidebar />
      </div>

      {sidebarOpen && (
        <div
          className="settings-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="settings-main">
        <div className="settings-container">

          <header className="settings-header">
            <button
              type="button"
              className="settings-sidebar-toggle"
              onClick={() => setSidebarOpen((previous) => !previous)}
              aria-label={
                sidebarOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
            >
              {sidebarOpen ? "✕" : "☰"}
            </button>

            <div>
              <span className="settings-eyebrow">ACCOUNT CONTROL</span>
              <h1>Settings</h1>
              <p>
                Manage your profile, security and application preferences.
              </p>
            </div>

            <div className="settings-header-icon">⚙</div>
          </header>

          {message.text && (
            <div className={`settings-message ${message.type}`}>
              <span>{message.type === "success" ? "✓" : "!"}</span>
              {message.text}
            </div>
          )}

          {/* PROFILE INFORMATION */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <div className="settings-icon">👤</div>
              <div>
                <h2>Profile Information</h2>
                <p>Update your personal account details.</p>
              </div>
            </div>

            <form onSubmit={handleProfileSave}>
              <div className="settings-form-grid">
                <div className="settings-field">
                  <label htmlFor="profile-name">Full Name</label>
                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="profile-email">Email Address</label>
                  <input
                    id="profile-email"
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <button
                className="settings-primary-btn"
                type="submit"
                disabled={savingProfile}
              >
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </section>

          {/* GENERAL PREFERENCES */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <div className="settings-icon">🌐</div>
              <div>
                <h2>General Preferences</h2>
                <p>
                  Customize how SpendWise looks and displays information.
                </p>
              </div>
            </div>

            <form onSubmit={handlePreferencesSave}>
              <div className="settings-form-grid">
                <div className="settings-field">
                  <label htmlFor="currency">Currency</label>
                  <select
                    id="currency"
                    name="currency"
                    value={preferences.currency}
                    onChange={handlePreferenceChange}
                  >
                    <option value="INR">INR - Indian Rupee (₹)</option>
                    <option value="USD">USD - US Dollar ($)</option>
                    <option value="EUR">EUR - Euro (€)</option>
                    <option value="GBP">GBP - British Pound (£)</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label htmlFor="theme">Appearance</label>
                  <select
                    id="theme"
                    name="theme"
                    value={preferences.theme}
                    onChange={handlePreferenceChange}
                  >
                    <option value="dark">Dark Mode</option>
                    <option value="light">Light Mode</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label htmlFor="date-format">Date Format</label>
                  <select
                    id="date-format"
                    name="date_format"
                    value={preferences.date_format}
                    onChange={handlePreferenceChange}
                  >
                    <option value="DD-MM-YYYY">DD-MM-YYYY</option>
                    <option value="MM-DD-YYYY">MM-DD-YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>

              <button
                className="settings-primary-btn"
                type="submit"
                disabled={savingPreferences}
              >
                {savingPreferences ? "Saving..." : "Save Preferences"}
              </button>
            </form>
          </section>

          {/* NOTIFICATIONS */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <div className="settings-icon">🔔</div>
              <div>
                <h2>Notifications</h2>
                <p>
                  Choose which application notifications you prefer.
                </p>
              </div>
            </div>

            <form onSubmit={handlePreferencesSave}>
              <div className="settings-toggle-list">
                <label className="settings-toggle-row">
                  <div>
                    <strong>General Notifications</strong>
                    <span>
                      Receive important application notifications.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    name="notifications"
                    checked={preferences.notifications}
                    onChange={handlePreferenceChange}
                  />
                </label>

                <label className="settings-toggle-row">
                  <div>
                    <strong>Budget Alerts</strong>
                    <span>
                      Get alerts when your spending approaches your budget.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    name="budget_alerts"
                    checked={preferences.budget_alerts}
                    onChange={handlePreferenceChange}
                  />
                </label>

                <label className="settings-toggle-row">
                  <div>
                    <strong>Monthly Summary</strong>
                    <span>
                      Enable your monthly expense summary preference.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    name="monthly_summary"
                    checked={preferences.monthly_summary}
                    onChange={handlePreferenceChange}
                  />
                </label>
              </div>

              <button
                className="settings-primary-btn"
                type="submit"
                disabled={savingPreferences}
              >
                {savingPreferences ? "Saving..." : "Save Notifications"}
              </button>
            </form>
          </section>

          {/* ACCOUNT SECURITY */}
          <section className="settings-card">
            <div className="settings-section-heading">
              <div className="settings-icon">🔐</div>
              <div>
                <h2>Account Security</h2>
                <p>
                  Keep your account secure by updating your password.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword}>
              <div className="settings-form-grid">
                <div className="settings-field settings-full-width">
                  <label htmlFor="current-password">
                    Current Password
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    name="currentPassword"
                    value={passwords.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="new-password">New Password</label>
                  <input
                    id="new-password"
                    type="password"
                    name="newPassword"
                    value={passwords.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="confirm-password">
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    name="confirmPassword"
                    value={passwords.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Re-enter new password"
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <button
                className="settings-primary-btn"
                type="submit"
                disabled={changingPassword}
              >
                {changingPassword ? "Updating..." : "Update Password"}
              </button>
            </form>
          </section>

          {/* ACCOUNT MANAGEMENT */}
          <section className="settings-card settings-logout-card">
            <div className="settings-section-heading">
              <div className="settings-icon">🚪</div>
              <div>
                <h2>Account Management</h2>
                <p>
                  Sign out of your SpendWise account on this device.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="settings-logout-btn"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </section>

          <footer className="settings-footer">
            SpendWise · Manage your money with confidence.
          </footer>

        </div>
      </main>
    </div>
  );
}

export default Settings;