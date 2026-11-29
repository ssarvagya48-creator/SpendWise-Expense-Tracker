
import { Link } from "react-router-dom";
import "./LandingPage.css";

function LandingPage() {
  return (
    <main className="landing-page">
      <nav className="landing-navbar">
        <Link to="/" className="landing-brand">
          <span className="landing-brand-icon">S</span>
          <span>Spend<span>Wise</span></span>
        </Link>

        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to="/login" className="landing-login-link">Login</Link>
          <Link to="/signup" className="landing-nav-cta">Get Started</Link>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-hero-content">
          <span className="landing-badge">
            SMARTER MONEY MANAGEMENT
          </span>

          <h1>
            Take control of your money.
            <span> Build your future.</span>
          </h1>

          <p>
            Track expenses, manage budgets, monitor savings goals
            and make smarter financial decisions — all in one place.
          </p>

          <div className="landing-hero-actions">
            <Link to="/signup" className="landing-primary-btn">
              Start for free <span>→</span>
            </Link>
            <Link to="/login" className="landing-secondary-btn">
              Login to account
            </Link>
          </div>

          <div className="landing-trust-line">
            <span>✓</span> Simple tracking
            <span>✓</span> Clear insights
            <span>✓</span> Better planning
          </div>
        </div>

        <div className="landing-visual">
          <div className="landing-visual-glow" />
          <div className="landing-preview-card">
            <div className="landing-preview-top">
              <div>
                <span>YOUR FINANCIAL OVERVIEW</span>
                <h3>Dashboard</h3>
              </div>
              <span className="landing-preview-dot" />
            </div>

            <div className="landing-preview-balance">
              <span>Total balance</span>
              <h2>₹ — — —</h2>
              <small>Your finances at a glance</small>
            </div>

            <div className="landing-preview-stats">
              <div>
                <span>Income</span>
                <strong>₹ — — —</strong>
              </div>
              <div>
                <span>Expenses</span>
                <strong>₹ — — —</strong>
              </div>
            </div>

            <div className="landing-preview-chart">
              <div style={{ height: "35%" }} />
              <div style={{ height: "55%" }} />
              <div style={{ height: "43%" }} />
              <div style={{ height: "78%" }} />
              <div style={{ height: "62%" }} />
              <div style={{ height: "90%" }} />
              <div style={{ height: "70%" }} />
            </div>

            <div className="landing-preview-footer">
              <span>Spending overview</span>
              <span>Preview</span>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <span>WHAT YOU CAN DO</span>
          <h2>Everything you need to manage money</h2>
          <p>One simple place to understand and organize your finances.</p>
        </div>

        <div className="landing-feature-grid">
          <article className="landing-feature-card">
            <div className="landing-feature-icon">↔</div>
            <h3>Track Transactions</h3>
            <p>Keep a clear record of your income and everyday expenses.</p>
          </article>

          <article className="landing-feature-card">
            <div className="landing-feature-icon">◫</div>
            <h3>Manage Budgets</h3>
            <p>Set category-wise limits and stay aware of your spending.</p>
          </article>

          <article className="landing-feature-card">
            <div className="landing-feature-icon">▥</div>
            <h3>Financial Reports</h3>
            <p>Understand your financial patterns with organized reports.</p>
          </article>

          <article className="landing-feature-card">
            <div className="landing-feature-icon">◎</div>
            <h3>Savings Goals</h3>
            <p>Set savings targets and track your progress over time.</p>
          </article>
        </div>
      </section>

      <section className="landing-about" id="about">
        <div>
          <span>YOUR MONEY, YOUR PLAN</span>
          <h2>Make every financial decision count.</h2>
          <p>
            SpendWise is designed to make personal finance easier to
            understand. Organize your money, set meaningful goals and
            build better financial habits at your own pace.
          </p>
        </div>

        <Link to="/signup" className="landing-primary-btn">
          Create your account →
        </Link>
      </section>

      <footer className="landing-footer">
        <Link to="/" className="landing-brand">
          <span className="landing-brand-icon">S</span>
          <span>Spend<span>Wise</span></span>
        </Link>
        <p>© {new Date().getFullYear()} SpendWise. All rights reserved.</p>
      </footer>
    </main>
  );
}

export default LandingPage;
