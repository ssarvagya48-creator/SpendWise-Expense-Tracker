import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./SavingsGoals.css";

const API_URL = "http://localhost:5000/api/goals";

// Get authentication token
const getAuthToken = () =>
  localStorage.getItem("token") || sessionStorage.getItem("token");

function SavingsGoals() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [goals, setGoals] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    target: "",
    saved: "",
    deadline: "",
  });

  // Fetch goals from MySQL
  const fetchGoals = async () => {
    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error("Please login again to continue.");
      }

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch savings goals");
      }

      const data = await response.json();

      const formattedGoals = data.goals.map((goal) => ({
        ...goal,
        target: Number(goal.target),
        saved: Number(goal.saved),
        deadline: goal.deadline
          ? String(goal.deadline).slice(0, 10)
          : "",
      }));

      setGoals(formattedGoals);
    } catch (error) {
      console.error("Fetch Goals Error:", error);
      alert(error.message || "Unable to load savings goals.");
    } finally {
      setLoading(false);
    }
  };

  // Load goals when page opens
  useEffect(() => {
    fetchGoals();
  }, []);

  // Calculate summary
  const totalTarget = goals.reduce(
    (sum, goal) => sum + Number(goal.target),
    0
  );

  const totalSaved = goals.reduce(
    (sum, goal) => sum + Number(goal.saved),
    0
  );

  const currency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Reset form
  const resetForm = () => {
    setForm({
      name: "",
      target: "",
      saved: "",
      deadline: "",
    });

    setEditingId(null);
  };

  // Add or update goal
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      form.target === "" ||
      form.saved === ""
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (
      !Number.isFinite(Number(form.target)) ||
      !Number.isFinite(Number(form.saved)) ||
      Number(form.target) <= 0 ||
      Number(form.saved) < 0
    ) {
      alert("Please enter valid amounts.");
      return;
    }

    const goalData = {
      name: form.name.trim(),
      target: Number(form.target),
      saved: Number(form.saved),
      deadline: form.deadline || null,
    };

    try {
      setSaving(true);

      const token = getAuthToken();

      if (!token) {
        throw new Error("Please login again to continue.");
      }

      const response = await fetch(
        editingId !== null
          ? `${API_URL}/${editingId}`
          : API_URL,
        {
          method: editingId !== null ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(goalData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Goal operation failed");
      }

      alert(
        editingId !== null
          ? "Savings goal updated successfully!"
          : "Savings goal added successfully!"
      );

      resetForm();
      await fetchGoals();
    } catch (error) {
      console.error("Save Goal Error:", error);
      alert(error.message || "Unable to save goal.");
    } finally {
      setSaving(false);
    }
  };

  // Edit goal
  const handleEdit = (goal) => {
    setForm({
      name: goal.name,
      target: String(goal.target),
      saved: String(goal.saved),
      deadline: goal.deadline || "",
    });

    setEditingId(goal.id);
  };

  // Delete goal
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this savings goal?")) {
      return;
    }

    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error("Please login again to continue.");
      }

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed");
      }

      if (editingId === id) {
        resetForm();
      }

      alert("Savings goal deleted successfully!");

      await fetchGoals();
    } catch (error) {
      console.error("Delete Goal Error:", error);
      alert(error.message || "Unable to delete goal.");
    }
  };

  return (
    <div className="savings-page">

      {/* Sidebar */}
      <div
        className={`sidebar-container ${
          sidebarOpen ? "sidebar-visible" : ""
        }`}
      >
        <Sidebar />
      </div>

      {sidebarOpen && (
        <div
          className="savings-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="savings-main">

        {/* Header */}
        <header className="savings-header">
          <button
            className="savings-menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? "✕" : "☰"}
          </button>

          <div>
            <p className="savings-eyebrow">PLAN YOUR FUTURE</p>

            <h1>Savings Goals</h1>

            <p className="savings-subtitle">
              Set targets, track your progress and reach your goals.
            </p>
          </div>
        </header>

        {/* Summary */}
        <section className="savings-summary">

          <div className="savings-summary-card">
            <span>Total Goals</span>
            <h2>{goals.length}</h2>
          </div>

          <div className="savings-summary-card">
            <span>Total Target</span>
            <h2>{currency(totalTarget)}</h2>
          </div>

          <div className="savings-summary-card">
            <span>Total Saved</span>
            <h2>{currency(totalSaved)}</h2>
          </div>

        </section>

        {/* Main Content */}
        <section className="savings-content">

          {/* Goal Form */}
          <div className="savings-form-card">
            <h2>
              {editingId !== null ? "Edit Goal" : "Create a Goal"}
            </h2>

            <p>What are you saving money for?</p>

            <form onSubmit={handleSubmit}>

              <label>Goal Name</label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. New Laptop"
              />

              <label>Target Amount (₹)</label>

              <input
                type="number"
                min="1"
                step="0.01"
                name="target"
                value={form.target}
                onChange={handleChange}
                placeholder="Enter target amount"
              />

              <label>Amount Saved (₹)</label>

              <input
                type="number"
                min="0"
                step="0.01"
                name="saved"
                value={form.saved}
                onChange={handleChange}
                placeholder="Enter saved amount"
              />

              <label>Target Date (Optional)</label>

              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
              />

              <button
                type="submit"
                className="savings-submit-btn"
                disabled={saving}
              >
                {saving
                  ? "Please wait..."
                  : editingId !== null
                  ? "Update Goal"
                  : "Add Goal"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="savings-cancel-btn"
                  onClick={resetForm}
                >
                  Cancel Edit
                </button>
              )}

            </form>
          </div>

          {/* Goals List */}
          <div className="savings-list-card">

            <div className="savings-list-heading">
              <div>
                <h2>Your Goals</h2>
                <p>
                  Keep moving towards your financial targets.
                </p>
              </div>

              <span>{goals.length} goals</span>
            </div>

            {loading ? (
              <div className="savings-empty">
                <h3>Loading savings goals...</h3>
              </div>
            ) : goals.length === 0 ? (
              <div className="savings-empty">
                <div className="savings-empty-icon">◎</div>

                <h3>No savings goals yet</h3>

                <p>
                  Create your first goal and start planning ahead.
                </p>
              </div>
            ) : (
              <div className="savings-goal-list">

                {goals.map((goal) => {
                  const percentage =
                    Number(goal.target) > 0
                      ? Math.min(
                          (Number(goal.saved) /
                            Number(goal.target)) * 100,
                          100
                        )
                      : 0;

                  const completed =
                    Number(goal.saved) >= Number(goal.target);

                  return (
                    <article
                      className="savings-goal-item"
                      key={goal.id}
                    >

                      <div className="savings-goal-top">
                        <div>
                          <h3>{goal.name}</h3>

                          <p>
                            {currency(goal.saved)} saved of{" "}
                            {currency(goal.target)}
                          </p>
                        </div>

                        <div className="savings-goal-actions">
                          <button onClick={() => handleEdit(goal)}>
                            Edit
                          </button>

                          <button onClick={() => handleDelete(goal.id)}>
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="savings-progress-track">
                        <div
                          className="savings-progress-fill"
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>

                      <div className="savings-goal-bottom">
                        <span>
                          {Math.round(percentage)}% completed
                        </span>

                        <span>
                          {completed
                            ? "Goal reached!"
                            : `${currency(
                                Number(goal.target) -
                                  Number(goal.saved)
                              )} remaining`}
                        </span>
                      </div>

                      {goal.deadline && (
                        <p className="savings-deadline">
                          Target date: {goal.deadline}
                        </p>
                      )}

                    </article>
                  );
                })}

              </div>
            )}

          </div>

        </section>
      </main>
    </div>
  );
}

export default SavingsGoals;