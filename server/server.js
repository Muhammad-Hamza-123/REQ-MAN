const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const app = express();
const port = 3001;

app.use(express.json());
app.use(cors());

// MySQL Connection
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "SQL@123456",
  database: "my_database",
});

connection.connect((err) => {
  if (err) {
    console.error("Error connecting to database:", err.stack);
    return;
  }
  console.log("✅ Connected to MySQL database");
});

// --- Authentication ---
app.post("/auth/register", (req, res) => {
  let { userId, password } = req.body;
  userId = userId.trim();

  connection.query("SELECT * FROM users WHERE userId = ?", [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length > 0) {
      return res.status(400).json({ message: "❌ Username already taken! Choose another." });
    }

    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) return res.status(500).json({ message: "Error processing password" });

      connection.query("INSERT INTO users (userId, password) VALUES (?, ?)", [userId, hashedPassword], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        return res.json({ message: "✅ Account created successfully!" });
      });
    });
  });
});
app.get("/api/requests/history/:userId", (req, res) => {
  const { userId } = req.params;

  const sql = `
    SELECT r.*, p.name AS professor_name, p.department, p.email
    FROM requests r
    JOIN professors p ON r.professorId = p.id
    WHERE r.userId = ?
    ORDER BY r.id DESC
  `;

  connection.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Error fetching request history:", err);
      return res.status(500).json({ message: "Error fetching request history" });
    }

    res.json(results);
  });
});



app.post("/auth/login", (req, res) => {
  const { userId, password } = req.body;

  connection.query("SELECT * FROM users WHERE userId = ?", [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length === 0) {
      return res.status(404).json({ message: "❌ User not found" });
    }

    bcrypt.compare(password, results[0].password, (err, isMatch) => {
      if (err) return res.status(500).json({ message: "Error comparing password" });

      if (isMatch) {
        res.json({ message: "✅ Login successful!" });
      } else {
        res.status(400).json({ message: "❌ Invalid credentials" });
      }
    });
  });
});

// --- Professors by Department ---
app.get("/api/professors/:department", (req, res) => {
  const { department } = req.params;
  connection.query("SELECT * FROM professors WHERE department = ?", [department], (err, results) => {
    if (err) return res.status(500).json({ message: "Error fetching professors" });
    res.json(results);
  });
});

// --- Professor Details by ID ---
app.get("/api/professor/:id", (req, res) => {
  const { id } = req.params;
  connection.query("SELECT * FROM professors WHERE id = ?", [id], (err, results) => {
    if (err) return res.status(500).json({ message: "Error fetching professor details" });
    if (results.length === 0) return res.status(404).json({ message: "❌ Professor not found" });
    res.json(results[0]);
  });
});

// --- Submit a Request ---
app.post("/api/requests", (req, res) => {
  const { userId, reason, professorId, registrationNumber } = req.body;
  if (!userId) return res.status(400).json({ message: "User must be logged in!" });

  const query = "INSERT INTO requests (userId, reason, professorId, registrationNumber, status) VALUES (?, ?, ?, ?, 'pending')";
  connection.query(query, [userId, reason, professorId, registrationNumber], (err) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json({ message: "✅ Request submitted successfully" });
  });
});

// --- Check Request Status ---
app.get("/api/requestStatus/:userId", (req, res) => {
  const { userId } = req.params;
  const query = `
    SELECT r.status, r.registrationNumber, p.*
    FROM requests r
    LEFT JOIN professors p ON r.professorId = p.id
    WHERE r.userId = ?
    ORDER BY r.id DESC
    LIMIT 1
  `;

  connection.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Error fetching request status" });
    if (results.length === 0) return res.status(404).json({ status: "no_request" });

    const response = {
      status: results[0].status,
      registrationNumber: results[0].registrationNumber,
    };

    if (results[0].status === "approved") {
      response.professor = results[0];
    }

    res.json(response);
  });
});

// --- Manager: View Pending Requests ---
app.get("/pending-requests", (req, res) => {
  const sql = `
    SELECT r.id, r.userId, r.reason, r.registrationNumber, p.name AS professor_name
    FROM requests r
    JOIN professors p ON r.professorId = p.id
    WHERE r.status = 'pending'
  `;

  connection.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// --- Manager: Approve/Reject ---
app.post("/update-request-status", (req, res) => {
  const { requestId, status } = req.body;
  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const sql = "UPDATE requests SET status = ? WHERE id = ?";
  connection.query(sql, [status, requestId], (err) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json({ message: `✅ Request ${status} successfully` });
  });
});

// --- Manager: View All Requests ---
app.get("/manager-requests", (req, res) => {
  const sql = `
    SELECT r.id, r.userId, r.reason, r.registrationNumber, p.name AS professor_name, r.status
    FROM requests r
    JOIN professors p ON r.professorId = p.id
  `;

  connection.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// --- Start Server ---
app.listen(port, () => {
  console.log(`🚀 Server is running on http://localhost:${port}`);
});
