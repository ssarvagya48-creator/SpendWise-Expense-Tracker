import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "./Transactions.css";

const API_URL = "http://localhost:5000/api/transactions";

// Get JWT token from localStorage or sessionStorage
const getAuthToken = () =>
  localStorage.getItem("token") || sessionStorage.getItem("token");

function Transactions() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const transactionFormRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    category: "",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    type: "expense",
  });

  // Fetch transactions from MySQL database
  const fetchTransactions = async () => {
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
        throw new Error("Failed to fetch transactions");
      }

      const data = await response.json();

      const formattedTransactions = data.transactions.map((item) => ({
        ...item,
        name: item.title,
        date: String(item.date).slice(0, 10),
        amount: Number(item.amount),
      }));

      setTransactions(formattedTransactions);
    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Unable to load transactions. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  // Load transactions when page opens
  useEffect(() => {
    fetchTransactions();
  }, []);

  const scrollToTransactionForm = () => {
    transactionFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  // Calculate income, expenses and balance
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const balance = totalIncome - totalExpenses;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({
      name: "",
      category: "",
      amount: "",
      date: new Date().toISOString().slice(0, 10),
      type: "expense",
    });

    setEditingId(null);
  };

  // Add or update transaction in MySQL
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.category ||
      !form.amount ||
      !form.date
    ) {
      alert("Please fill all fields.");
      return;
    }

    if (Number(form.amount) <= 0) {
      alert("Please enter an amount greater than zero.");
      return;
    }

    const transactionData = {
      title: form.name.trim(),
      category: form.category,
      amount: Number(form.amount),
      date: form.date,
      type: form.type,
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
          body: JSON.stringify(transactionData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Transaction operation failed"
        );
      }

      alert(
        editingId !== null
          ? "Transaction updated successfully!"
          : "Transaction added successfully!"
      );

      resetForm();
      await fetchTransactions();
    } catch (error) {
      console.error("Save Error:", error);
      alert(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Load transaction details into form for editing
  const handleEdit = (item) => {
    setForm({
      name: item.name,
      category: item.category,
      amount: String(item.amount),
      date: item.date,
      type: item.type,
    });

    setEditingId(item.id);
    scrollToTransactionForm();
  };

  // Delete transaction from MySQL
  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this transaction?"
      )
    ) {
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

      alert("Transaction deleted successfully!");

      await fetchTransactions();
    } catch (error) {
      console.error("Delete Error:", error);
      alert(error.message || "Unable to delete transaction.");
    }
  };

  // Search and filter transactions
  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="transactions-page">
      <div
        className={`sidebar-container ${
          sidebarOpen ? "sidebar-visible" : ""
        }`}
      >
        <Sidebar />
      </div>

      {sidebarOpen && (
        <div
          className="transactions-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="transactions-main">
        <header className="transactions-header">
          <button
            type="button"
            className="transactions-sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? "✕" : "☰"}
          </button>

          <div>
            <p className="transactions-eyebrow">
              MONEY MANAGEMENT
            </p>

            <h1>Transactions</h1>

            <p className="transactions-subtitle">
              Keep track of your income and everyday expenses.
            </p>
          </div>

          <button
            type="button"
            className="add-transaction-btn"
            onClick={scrollToTransactionForm}
          >
            + Add Transaction
          </button>
        </header>

        <section className="transaction-summary">
          <div className="transaction-summary-card">
            <span>Total Balance</span>
            <h2>{formatCurrency(balance)}</h2>
          </div>

          <div className="transaction-summary-card">
            <span>Total Income</span>
            <h2>{formatCurrency(totalIncome)}</h2>
          </div>

          <div className="transaction-summary-card">
            <span>Total Expenses</span>
            <h2>{formatCurrency(totalExpenses)}</h2>
          </div>
        </section>

        <section
          className="transaction-form-card"
          ref={transactionFormRef}
        >
          <div className="transaction-section-heading">
            <div>
              <h2>
                {editingId !== null
                  ? "Edit Transaction"
                  : "Add Transaction"}
              </h2>

              <p>Enter the details of your transaction below.</p>
            </div>
          </div>

          <form
            className="transaction-form"
            onSubmit={handleSubmit}
          >
            <div className="transaction-field">
              <label htmlFor="transaction-name">
                Transaction Name
              </label>

              <input
                id="transaction-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Grocery shopping"
              />
            </div>

            <div className="transaction-field">
              <label htmlFor="transaction-category">
                Category
              </label>

              <select
                id="transaction-category"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="">Select category</option>
                <option value="Food">Food</option>
                <option value="Shopping">Shopping</option>
                <option value="Travel">Travel</option>
                <option value="Bills">Bills</option>
                <option value="Education">Education</option>
                <option value="Health">Health</option>
                <option value="Salary">Salary</option>
                <option value="Business">Business</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="transaction-field">
              <label htmlFor="transaction-amount">
                Amount (₹)
              </label>

              <input
                id="transaction-amount"
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={handleChange}
                placeholder="Enter amount"
              />
            </div>

            <div className="transaction-field">
              <label htmlFor="transaction-date">Date</label>

              <input
                id="transaction-date"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
              />
            </div>

            <div className="transaction-field">
              <label htmlFor="transaction-type">
                Transaction Type
              </label>

              <select
                id="transaction-type"
                name="type"
                value={form.type}
                onChange={handleChange}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="transaction-form-actions">
              <button
                type="submit"
                className="transaction-submit-btn"
                disabled={saving}
              >
                {saving
                  ? "Please wait..."
                  : editingId !== null
                  ? "Update Transaction"
                  : "Add Transaction"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="transaction-cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="transaction-list-card">
          <div className="transaction-list-heading">
            <div>
              <h2>All Transactions</h2>
              <p>View and manage your transaction history.</p>
            </div>

            <span>{filteredTransactions.length} records</span>
          </div>

          <div className="transaction-toolbar">
            <input
              type="search"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search transactions"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter transactions"
            >
              <option value="all">All Transactions</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
          </div>

          {loading ? (
            <div className="transactions-empty">
              <h3>Loading transactions...</h3>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="transactions-empty">
              <div className="transactions-empty-icon">⇄</div>

              <h3>
                {transactions.length === 0
                  ? "No transactions yet"
                  : "No matching transactions"}
              </h3>

              <p>
                {transactions.length === 0
                  ? "Add your first transaction to see it here."
                  : "Try changing your search or filter."}
              </p>

              {transactions.length === 0 && (
                <button
                  type="button"
                  onClick={scrollToTransactionForm}
                >
                  Add your first transaction
                </button>
              )}
            </div>
          ) : (
            <div className="transactions-table-wrapper">
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th>Transaction</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.category}</td>
                      <td>{item.date}</td>

                      <td>
                        <span
                          className={`transaction-type-badge ${item.type}`}
                        >
                          {item.type}
                        </span>
                      </td>

                      <td
                        className={
                          item.type === "income"
                            ? "transaction-income"
                            : "transaction-expense"
                        }
                      >
                        {item.type === "income" ? "+" : "-"}
                        {formatCurrency(item.amount)}
                      </td>

                      <td>
                        <div className="transaction-actions">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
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
        </section>

        <div className="transactions-bottom-link">
          <Link to="/dashboard">
            ← Back to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}

export default Transactions;