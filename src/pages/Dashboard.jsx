import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "./Dashboard.css";

const API_URL = "http://localhost:5000/api/transactions";

// Get authentication token
const getAuthToken = () =>
  localStorage.getItem("token") || sessionStorage.getItem("token");

function Dashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => window.innerWidth > 600
  );

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch transactions from MySQL
  useEffect(() => {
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
          amount: Number(item.amount),
          date: String(item.date).slice(0, 10),
        }));

        setTransactions(formattedTransactions);
      } catch (error) {
        console.error("Dashboard Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Calculate income
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Calculate expenses
  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Calculate balance
  const totalBalance = totalIncome - totalExpenses;

  // Format currency
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  return (
    <div className="dashboard-page">

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="dashboard-overlay"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`sidebar-container ${
          isSidebarOpen ? "sidebar-visible" : "sidebar-hidden"
        }`}
      >
        <Sidebar />
      </div>

      {/* Main content */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <button
            className="dashboard-sidebar-toggle"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label="Toggle sidebar"
          >
            {isSidebarOpen ? "✕" : "☰"}
          </button>

          <div className="dashboard-heading">
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your financial overview.</p>
          </div>
        </header>

        {/* Summary Cards */}
        <section className="dashboard-summary">

          <div className="dashboard-card balance-card">
            <span>Total Balance</span>
            <h2>{formatCurrency(totalBalance)}</h2>
            <p>Your current balance</p>
          </div>

          <div className="dashboard-card income-card">
            <span>Total Income</span>
            <h2>{formatCurrency(totalIncome)}</h2>
            <p>Your total earnings</p>
          </div>

          <div className="dashboard-card expense-card">
            <span>Total Expenses</span>
            <h2>{formatCurrency(totalExpenses)}</h2>
            <p>Your total spending</p>
          </div>

        </section>

        {/* Main Dashboard Content */}
        <section className="dashboard-content-grid">

          {/* Recent Transactions */}
          <div className="dashboard-panel">

            <div className="dashboard-panel-heading">
              <div>
                <h2>Recent Transactions</h2>
                <p>Your latest financial activities</p>
              </div>

              <Link to="/transactions">View All</Link>
            </div>

            {loading ? (
              <div className="dashboard-empty">
                <h3>Loading transactions...</h3>
              </div>
            ) : transactions.length === 0 ? (
              <div className="dashboard-empty">
                <div className="dashboard-empty-icon">⇄</div>
                <h3>No transactions yet</h3>
                <p>
                  Your recent income and expenses will appear here
                  after you add transactions.
                </p>

                <Link
                  to="/transactions"
                  className="dashboard-primary-btn"
                >
                  Add Transaction
                </Link>
              </div>
            ) : (
              <div className="dashboard-transactions-list">
                {transactions.slice(0, 5).map((item) => (
                  <div
                    className="dashboard-transaction"
                    key={item.id}
                  >
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.category}</p>
                    </div>

                    <strong
                      className={
                        item.type === "income"
                          ? "transaction-income"
                          : "transaction-expense"
                      }
                    >
                      {item.type === "income" ? "+" : "-"}
                      {formatCurrency(item.amount)}
                    </strong>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Quick Actions */}
          <div className="dashboard-panel dashboard-quick-panel">

            <h2>Quick Actions</h2>
            <p>Manage your finances easily.</p>

            <Link
              to="/transactions"
              className="dashboard-action-link"
            >
              <span>＋</span>
              <div>
                <strong>Add Transaction</strong>
                <small>Record your income or expense</small>
              </div>
            </Link>

            <Link
              to="/budgets"
              className="dashboard-action-link"
            >
              <span>◫</span>
              <div>
                <strong>Manage Budgets</strong>
                <small>Plan your monthly spending</small>
              </div>
            </Link>

            <Link
              to="/savings-goals"
              className="dashboard-action-link"
            >
              <span>◎</span>
              <div>
                <strong>Savings Goals</strong>
                <small>Track your financial targets</small>
              </div>
            </Link>

            <Link
              to="/reports"
              className="dashboard-action-link"
            >
              <span>▥</span>
              <div>
                <strong>View Reports</strong>
                <small>Understand your spending</small>
              </div>
            </Link>

          </div>

        </section>

      </main>
    </div>
  );
}

export default Dashboard;