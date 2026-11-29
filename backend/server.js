
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

app.use(cors());
app.use(express.json());

// =====================================
// JWT AUTHENTICATION
// =====================================

const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = decoded;
    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

// All personal data APIs require login
app.use("/api/transactions", verifyToken);
app.use("/api/budgets", verifyToken);
app.use("/api/goals", verifyToken);

// =====================================
// DATABASE CONNECTION CHECK
// =====================================

app.get("/", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.send("SpendWise Backend + MySQL Connected Successfully!");
  } catch (error) {
    console.error(error);
    res.status(500).send("Database connection failed");
  }
});

// =====================================
// TRANSACTIONS APIs
// =====================================

// GET TRANSACTIONS OF LOGGED-IN USER

app.get("/api/transactions", async (req, res) => {
  try {
    const [transactions] = await db.query(
      "SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC, id DESC",
      [req.user.id]
    );

    res.json({ transactions });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch transactions"
    });
  }
});

// ADD TRANSACTION

app.post("/api/transactions", async (req, res) => {
  try {
    const { title, amount, category, type, date } = req.body;

    if (
      !title?.trim() ||
      amount === undefined ||
      !category?.trim() ||
      !type ||
      !date
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (
      !["income", "expense"].includes(type) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Invalid type or amount"
      });
    }

    const [result] = await db.query(
      `INSERT INTO transactions
      (user_id, title, amount, category, type, date)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title.trim(),
        amount,
        category.trim(),
        type,
        date
      ]
    );

    res.status(201).json({
      message: "Transaction added successfully",
      id: result.insertId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to add transaction"
    });
  }
});

// UPDATE TRANSACTION

app.put("/api/transactions/:id", async (req, res) => {
  try {
    const { title, amount, category, type, date } = req.body;

    if (
      !title?.trim() ||
      amount === undefined ||
      !category?.trim() ||
      !type ||
      !date
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (
      !["income", "expense"].includes(type) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Invalid transaction details"
      });
    }

    const [result] = await db.query(
      `UPDATE transactions
      SET title=?, amount=?, category=?, type=?, date=?
      WHERE id=? AND user_id=?`,
      [
        title.trim(),
        amount,
        category.trim(),
        type,
        date,
        req.params.id,
        req.user.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Transaction not found"
      });
    }

    res.json({
      message: "Transaction updated successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to update transaction"
    });
  }
});

// DELETE TRANSACTION

app.delete("/api/transactions/:id", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM transactions WHERE id=? AND user_id=?",
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Transaction not found"
      });
    }

    res.json({
      message: "Transaction deleted successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to delete transaction"
    });
  }
});

// =====================================
// BUDGETS APIs
// =====================================

// GET BUDGETS OF LOGGED-IN USER

app.get("/api/budgets", async (req, res) => {
  try {
    const [budgets] = await db.query(
      "SELECT * FROM budgets WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    );

    res.json({ budgets });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch budgets"
    });
  }
});

// ADD BUDGET

app.post("/api/budgets", async (req, res) => {
  try {
    const { category, limit, spent } = req.body;

    if (
      !category?.trim() ||
      limit === undefined ||
      spent === undefined
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (
      !Number.isFinite(Number(limit)) ||
      !Number.isFinite(Number(spent)) ||
      Number(limit) <= 0 ||
      Number(spent) < 0
    ) {
      return res.status(400).json({
        message: "Invalid budget amounts"
      });
    }

    const [result] = await db.query(
      `INSERT INTO budgets
      (user_id, category, budget_limit, spent)
      VALUES (?, ?, ?, ?)`,
      [
        req.user.id,
        category.trim(),
        limit,
        spent
      ]
    );

    res.status(201).json({
      message: "Budget added successfully",
      id: result.insertId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to add budget"
    });
  }
});

// UPDATE BUDGET

app.put("/api/budgets/:id", async (req, res) => {
  try {
    const { category, limit, spent } = req.body;

    if (
      !category?.trim() ||
      limit === undefined ||
      spent === undefined
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (
      !Number.isFinite(Number(limit)) ||
      !Number.isFinite(Number(spent)) ||
      Number(limit) <= 0 ||
      Number(spent) < 0
    ) {
      return res.status(400).json({
        message: "Invalid budget amounts"
      });
    }

    const [result] = await db.query(
      `UPDATE budgets
      SET category=?, budget_limit=?, spent=?
      WHERE id=? AND user_id=?`,
      [
        category.trim(),
        limit,
        spent,
        req.params.id,
        req.user.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Budget not found"
      });
    }

    res.json({
      message: "Budget updated successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to update budget"
    });
  }
});

// DELETE BUDGET

app.delete("/api/budgets/:id", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM budgets WHERE id=? AND user_id=?",
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Budget not found"
      });
    }

    res.json({
      message: "Budget deleted successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to delete budget"
    });
  }
});

// =====================================
// SAVINGS GOALS APIs
// =====================================

// GET GOALS OF LOGGED-IN USER

app.get("/api/goals", async (req, res) => {
  try {
    const [goals] = await db.query(
      "SELECT * FROM savings_goals WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    );

    res.json({ goals });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch savings goals"
    });
  }
});

// ADD GOAL

app.post("/api/goals", async (req, res) => {
  try {
    const { name, target, saved, deadline } = req.body;

    if (
      !name?.trim() ||
      target === undefined ||
      saved === undefined
    ) {
      return res.status(400).json({
        message: "Required fields are missing"
      });
    }

    if (
      !Number.isFinite(Number(target)) ||
      !Number.isFinite(Number(saved)) ||
      Number(target) <= 0 ||
      Number(saved) < 0
    ) {
      return res.status(400).json({
        message: "Invalid goal amounts"
      });
    }

    const [result] = await db.query(
      `INSERT INTO savings_goals
      (user_id, name, target, saved, deadline)
      VALUES (?, ?, ?, ?, ?)`,
      [
        req.user.id,
        name.trim(),
        target,
        saved,
        deadline || null
      ]
    );

    res.status(201).json({
      message: "Savings goal added successfully",
      id: result.insertId
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to add savings goal"
    });
  }
});

// UPDATE GOAL

app.put("/api/goals/:id", async (req, res) => {
  try {
    const { name, target, saved, deadline } = req.body;

    if (
      !name?.trim() ||
      target === undefined ||
      saved === undefined
    ) {
      return res.status(400).json({
        message: "Required fields are missing"
      });
    }

    if (
      !Number.isFinite(Number(target)) ||
      !Number.isFinite(Number(saved)) ||
      Number(target) <= 0 ||
      Number(saved) < 0
    ) {
      return res.status(400).json({
        message: "Invalid goal amounts"
      });
    }

    const [result] = await db.query(
      `UPDATE savings_goals
      SET name=?, target=?, saved=?, deadline=?
      WHERE id=? AND user_id=?`,
      [
        name.trim(),
        target,
        saved,
        deadline || null,
        req.params.id,
        req.user.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Savings goal not found"
      });
    }

    res.json({
      message: "Savings goal updated successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to update savings goal"
    });
  }
});

// DELETE GOAL

app.delete("/api/goals/:id", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM savings_goals WHERE id=? AND user_id=?",
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Savings goal not found"
      });
    }

    res.json({
      message: "Savings goal deleted successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to delete savings goal"
    });
  }
});

// =====================================
// SIGNUP
// =====================================

app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    if (!JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET is missing in .env"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [existingUsers] = await db.query(
      "SELECT id FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        message: "Email is already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const [result] = await db.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name.trim(), normalizedEmail, hashedPassword]
    );

    res.status(201).json({
      message: "Account created successfully",
      userId: result.insertId
    });

  } catch (error) {
    console.error("Signup Error:", error);
    res.status(500).json({
      message: "Unable to create account"
    });
  }
});

// =====================================
// LOGIN
// =====================================

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    if (!JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET is missing in .env"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [users] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [normalizedEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const user = users[0];

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email
      },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({
      message: "Unable to login"
    });
  }
});

// =====================================
// USER SETTINGS
// =====================================

// GET SETTINGS

app.get("/api/settings", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.query(
      "SELECT * FROM user_settings WHERE user_id = ?",
      [userId]
    );

    if (rows.length === 0) {
      const [result] = await db.query(
        "INSERT INTO user_settings (user_id) VALUES (?)",
        [userId]
      );

      const [newSettings] = await db.query(
        "SELECT * FROM user_settings WHERE id = ?",
        [result.insertId]
      );

      return res.json({
        settings: newSettings[0]
      });
    }

    res.json({
      settings: rows[0]
    });

  } catch (error) {
    console.error("Get Settings Error:", error);
    res.status(500).json({
      message: "Failed to fetch settings"
    });
  }
});

// UPDATE SETTINGS

app.put("/api/settings", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      currency,
      theme,
      notifications,
      budget_alerts,
      monthly_summary,
      date_format
    } = req.body;

    const allowedCurrencies = ["INR", "USD", "EUR", "GBP"];
    const allowedThemes = ["dark", "light"];

    const allowedDateFormats = [
      "DD-MM-YYYY",
      "MM-DD-YYYY",
      "YYYY-MM-DD"
    ];

    if (
      !allowedCurrencies.includes(currency) ||
      !allowedThemes.includes(theme) ||
      !allowedDateFormats.includes(date_format)
    ) {
      return res.status(400).json({
        message: "Invalid preferences"
      });
    }

    if (
      typeof notifications !== "boolean" ||
      typeof budget_alerts !== "boolean" ||
      typeof monthly_summary !== "boolean"
    ) {
      return res.status(400).json({
        message: "Invalid notification preferences"
      });
    }

    await db.query(
      `INSERT INTO user_settings
      (
        user_id,
        currency,
        theme,
        notifications,
        budget_alerts,
        monthly_summary,
        date_format
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)

      ON DUPLICATE KEY UPDATE
      currency = VALUES(currency),
      theme = VALUES(theme),
      notifications = VALUES(notifications),
      budget_alerts = VALUES(budget_alerts),
      monthly_summary = VALUES(monthly_summary),
      date_format = VALUES(date_format)`,
      [
        userId,
        currency,
        theme,
        notifications,
        budget_alerts,
        monthly_summary,
        date_format
      ]
    );

    res.json({
      message: "Settings saved successfully"
    });

  } catch (error) {
    console.error("Update Settings Error:", error);
    res.status(500).json({
      message: "Failed to save settings"
    });
  }
});

// =====================================
// UPDATE USER PROFILE
// =====================================

app.put("/api/auth/profile", verifyToken, async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        message: "Name and email are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const [existing] = await db.query(
      "SELECT id FROM users WHERE email = ? AND id != ?",
      [normalizedEmail, req.user.id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Email is already in use"
      });
    }

    await db.query(
      "UPDATE users SET name = ?, email = ? WHERE id = ?",
      [name.trim(), normalizedEmail, req.user.id]
    );

    res.json({
      message: "Profile updated successfully",
      user: {
        id: req.user.id,
        name: name.trim(),
        email: normalizedEmail
      }
    });

  } catch (error) {
    console.error("Profile Update Error:", error);
    res.status(500).json({
      message: "Failed to update profile"
    });
  }
});

// =====================================
// CHANGE PASSWORD
// =====================================

app.put("/api/auth/change-password", verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Both passwords are required"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters"
      });
    }

    const [users] = await db.query(
      "SELECT password FROM users WHERE id = ?",
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const passwordMatch = await bcrypt.compare(
      currentPassword,
      users[0].password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Current password is incorrect"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await db.query(
      "UPDATE users SET password = ? WHERE id = ?",
      [hashedPassword, req.user.id]
    );

    res.json({
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error("Change Password Error:", error);
    res.status(500).json({
      message: "Failed to change password"
    });
  }
});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
  console.log(`SpendWise backend running on port ${PORT}`);
});
