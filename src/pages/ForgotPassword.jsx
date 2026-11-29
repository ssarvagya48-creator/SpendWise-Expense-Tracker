
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      alert("Please enter your email address.");
      return;
    }

    alert(
      "Password reset is not connected yet. Email functionality will be added with the backend."
    );
  };

  return (
    <main className="auth-page forgot-page">
      <Link to="/" className="auth-brand">
        <span className="auth-brand-icon">S</span>
        <span>Spend<span>Wise</span></span>
      </Link>

      <section className="auth-card forgot-card">
        <div className="forgot-icon">↗</div>

        <div className="auth-card-heading">
          <span className="auth-kicker">ACCOUNT RECOVERY</span>
          <h1>Forgot your password?</h1>
          <p>
            Enter the email address associated with your account.
            Password recovery will be connected when the backend is ready.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="recovery-email">Email address</label>
          <input
            id="recovery-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <button className="auth-submit-btn" type="submit">
            Continue
          </button>
        </form>

        <p className="auth-switch-text">
          Remembered your password? <Link to="/login">Back to login</Link>
        </p>
      </section>
    </main>
  );
}

export default ForgotPassword;
