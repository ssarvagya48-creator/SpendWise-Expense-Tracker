import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./Budgets.css";

const API_URL = "http://localhost:5000/api/budgets";

// Get authentication token
const getAuthToken = () =>
  localStorage.getItem("token") || sessionStorage.getItem("token");

function Budgets() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [budgets, setBudgets] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    category: "",
    limit: "",
    spent: "",
  });

  // Fetch budgets from MySQL
  const fetchBudgets = async () => {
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
        throw new Error("Failed to fetch budgets");
      }

      const data = await response.json();

      const formattedBudgets = data.budgets.map((item) => ({
        ...item,
        limit: Number(item.budget_limit),
        spent: Number(item.spent),
      }));

      setBudgets(formattedBudgets);
    } catch (error) {
      console.error("Fetch Budget Error:", error);
      alert(error.message || "Unable to load budgets.");
    } finally {
      setLoading(false);
    }
  };

  // Load budgets when page opens
  useEffect(() => {
    fetchBudgets();
  }, []);

  // Calculate summary
  const totalLimit = budgets.reduce(
    (sum, item) => sum + Number(item.limit),
    0
  );

  const totalSpent = budgets.reduce(
    (sum, item) => sum + Number(item.spent),
    0
  );

  const remaining = totalLimit - totalSpent;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Reset form
  const resetForm = () => {
    setForm({
      category: "",
      limit: "",
      spent: "",
    });

    setEditingId(null);
  };

  // Add or update budget
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.category.trim() ||
      form.limit === "" ||
      form.spent === ""
    ) {
      alert("Please fill all fields.");
      return;
    }

    if (
      Number(form.limit) <= 0 ||
      Number(form.spent) < 0 ||
      !Number.isFinite(Number(form.limit)) ||
      !Number.isFinite(Number(form.spent))
    ) {
      alert("Please enter valid amounts.");
      return;
    }

    const budgetData = {
      category: form.category.trim(),
      limit: Number(form.limit),
      spent: Number(form.spent),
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
          body: JSON.stringify(budgetData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Budget operation failed");
      }

      alert(
        editingId !== null
          ? "Budget updated successfully!"
          : "Budget added successfully!"
      );

      resetForm();
      await fetchBudgets();
    } catch (error) {
      console.error("Budget Save Error:", error);
      alert(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Edit budget
  const handleEdit = (item) => {
    setForm({
      category: item.category,
      limit: String(item.limit),
      spent: String(item.spent),
    });

    setEditingId(item.id);
  };

  // Delete budget
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this budget?")) {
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

      alert("Budget deleted successfully!");

      await fetchBudgets();
    } catch (error) {
      console.error("Budget Delete Error:", error);
      alert(error.message || "Unable to delete budget.");
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  return (
    <div className="budgets-page">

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
          className="budgets-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="budgets-main">

        {/* Header */}
        <header className="budgets-header">
          <button
            className="budgets-menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? "✕" : "☰"}
          </button>

          <div>
            <p className="budgets-eyebrow">
              FINANCIAL PLANNING
            </p>

            <h1>Budgets</h1>

            <p className="budgets-subtitle">
              Set spending limits and keep your expenses under control.
            </p>
          </div>
        </header>

        {/* Summary Cards */}
        <section className="budget-summary">

          <div className="budget-summary-card">
            <span>Total Budget</span>
            <h2>{formatCurrency(totalLimit)}</h2>
          </div>

          <div className="budget-summary-card">
            <span>Total Spent</span>
            <h2>{formatCurrency(totalSpent)}</h2>
          </div>

          <div className="budget-summary-card">
            <span>Remaining</span>
            <h2>{formatCurrency(remaining)}</h2>
          </div>

        </section>

        {/* Budget Content */}
        <section className="budget-content">

          {/* Budget Form */}
          <div className="budget-form-card">
            <h2>
              {editingId !== null ? "Edit Budget" : "Create Budget"}
            </h2>

            <p>
              Add a category and set its monthly spending limit.
            </p>

            <form onSubmit={handleSubmit}>

              <label>Category</label>

              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. Food, Travel, Shopping"
              />

              <label>Monthly Limit (₹)</label>

              <input
                type="number"
                name="limit"
                min="1"
                step="0.01"
                value={form.limit}
                onChange={handleChange}
                placeholder="Enter budget limit"
              />

              <label>Amount Spent (₹)</label>

              <input
                type="number"
                name="spent"
                min="0"
                step="0.01"
                value={form.spent}
                onChange={handleChange}
                placeholder="Enter amount spent"
              />

              <button
                type="submit"
                className="budget-submit-btn"
                disabled={saving}
              >
                {saving
                  ? "Please wait..."
                  : editingId !== null
                  ? "Update Budget"
                  : "Add Budget"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="budget-cancel-btn"
                  onClick={resetForm}
                >
                  Cancel Edit
                </button>
              )}

            </form>
          </div>

          {/* Budget List */}
          <div className="budget-list-card">

            <div className="budget-list-heading">
              <div>
                <h2>Your Budgets</h2>
                <p>Track your category-wise spending.</p>
              </div>

              <span>{budgets.length} budgets</span>
            </div>

            {loading ? (
              <div className="budget-empty">
                <h3>Loading budgets...</h3>
              </div>
            ) : budgets.length === 0 ? (
              <div className="budget-empty">
                <div className="budget-empty-icon">◫</div>

                <h3>No budgets yet</h3>

                <p>
                  Create your first budget to start tracking spending.
                </p>
              </div>
            ) : (
              <div className="budget-items">

                {budgets.map((item) => {
                  const percentage =
                    Number(item.limit) > 0
                      ? Math.min(
                          (Number(item.spent) /
                            Number(item.limit)) * 100,
                          100
                        )
                      : 0;

                  const overBudget =
                    Number(item.spent) > Number(item.limit);

                  return (
                    <div className="budget-item" key={item.id}>

                      <div className="budget-item-top">
                        <div>
                          <h3>{item.category}</h3>

                          <p>
                            {formatCurrency(item.spent)} of{" "}
                            {formatCurrency(item.limit)}
                          </p>
                        </div>

                        <div className="budget-item-actions">
                          <button
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(item.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="budget-progress-track">
                        <div
                          className={`budget-progress-fill ${
                            overBudget ? "over-budget" : ""
                          }`}
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>

                      <div className="budget-item-bottom">
                        <span>
                          {Math.round(percentage)}% used
                        </span>

                        <span
                          className={
                            overBudget ? "budget-warning" : ""
                          }
                        >
                          {overBudget
                            ? `${formatCurrency(
                                Number(item.spent) -
                                  Number(item.limit)
                              )} over budget`
                            : `${formatCurrency(
                                Number(item.limit) -
                                  Number(item.spent)
                              )} left`}
                        </span>
                      </div>

                    </div>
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

export default Budgets;