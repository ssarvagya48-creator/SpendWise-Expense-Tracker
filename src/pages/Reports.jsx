import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./Reports.css";

const API_URL = "http://localhost:5000/api/transactions";

// Get authentication token
const getAuthToken = () =>
  localStorage.getItem("token") || sessionStorage.getItem("token");

function Reports() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [month, setMonth] = useState("All");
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
        console.error("Reports Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Filter transactions by selected month
  const filteredTransactions =
    month === "All"
      ? transactions
      : transactions.filter((item) => {
          const date = new Date(item.date + "T00:00:00");
          return date.getMonth() === Number(month);
        });

  // Calculate income
  const income = filteredTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  // Calculate expenses
  const expenses = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  // Calculate net savings
  const balance = income - expenses;

  // Format currency
  const currency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  // Calculate expense category totals
  const categories = Object.values(
    filteredTransactions
      .filter((item) => item.type === "expense")
      .reduce((result, item) => {
        const name = item.category || "Other";

        if (!result[name]) {
          result[name] = { name, amount: 0 };
        }

        result[name].amount += Number(item.amount);

        return result;
      }, {})
  );

  const maxCategory = Math.max(
    ...categories.map((item) => item.amount),
    1
  );

  return (
    <div className="reports-page">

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
          className="reports-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="reports-main">

        {/* Header */}
        <header className="reports-header">
          <button
            className="reports-menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? "✕" : "☰"}
          </button>

          <div>
            <p className="reports-eyebrow">
              YOUR FINANCIAL OVERVIEW
            </p>

            <h1>Reports</h1>

            <p className="reports-subtitle">
              Understand your income and spending patterns.
            </p>
          </div>
        </header>

        {/* Month Filter */}
        <div className="reports-filter">
          <label htmlFor="report-month">
            Select month
          </label>

          <select
            id="report-month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            <option value="All">All transactions</option>

            {[
              "January", "February", "March", "April",
              "May", "June", "July", "August",
              "September", "October", "November", "December",
            ].map((name, index) => (
              <option key={name} value={String(index)}>
                {name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="report-panel">
            <h3>Loading reports...</h3>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <section className="reports-summary">

              <div className="reports-card">
                <span>Total Income</span>
                <h2>{currency(income)}</h2>
              </div>

              <div className="reports-card">
                <span>Total Expenses</span>
                <h2>{currency(expenses)}</h2>
              </div>

              <div className="reports-card">
                <span>Net Savings</span>
                <h2>{currency(balance)}</h2>
              </div>

            </section>

            {/* Reports Grid */}
            <section className="reports-grid">

              {/* Income vs Expenses */}
              <div className="report-panel">
                <h2>Income vs Expenses</h2>

                <p className="report-description">
                  Comparison of your total income and expenses.
                </p>

                {filteredTransactions.length === 0 ? (
                  <div className="report-empty">
                    <span>▥</span>
                    <h3>No report data available</h3>
                    <p>
                      Add transactions to see your financial report here.
                    </p>
                  </div>
                ) : (
                  <div className="comparison-chart">

                    <div className="comparison-row">
                      <span>Income</span>

                      <div className="comparison-track">
                        <div
                          className="comparison-fill income-fill"
                          style={{
                            width: `${
                              (income / Math.max(income, expenses, 1)) * 100
                            }%`,
                          }}
                        />
                      </div>

                      <strong>{currency(income)}</strong>
                    </div>

                    <div className="comparison-row">
                      <span>Expenses</span>

                      <div className="comparison-track">
                        <div
                          className="comparison-fill expense-fill"
                          style={{
                            width: `${
                              (expenses / Math.max(income, expenses, 1)) * 100
                            }%`,
                          }}
                        />
                      </div>

                      <strong>{currency(expenses)}</strong>
                    </div>

                  </div>
                )}
              </div>

              {/* Expense by Category */}
              <div className="report-panel">
                <h2>Expense by Category</h2>

                <p className="report-description">
                  See where your money is going.
                </p>

                {categories.length === 0 ? (
                  <div className="report-empty">
                    <span>◉</span>
                    <h3>No category data</h3>
                    <p>
                      Your expense categories will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="category-report-list">

                    {categories.map((item) => (
                      <div
                        className="category-report-item"
                        key={item.name}
                      >
                        <div className="category-report-heading">
                          <span>{item.name}</span>
                          <strong>{currency(item.amount)}</strong>
                        </div>

                        <div className="comparison-track">
                          <div
                            className="comparison-fill category-fill"
                            style={{
                              width: `${
                                (item.amount / maxCategory) * 100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}

                  </div>
                )}
              </div>

            </section>

            <div className="reports-note">
              <strong>Note:</strong> Reports are generated using your
              saved transaction data.
            </div>
          </>
        )}

      </main>
    </div>
  );
}

export default Reports;