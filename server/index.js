
const express = require("express");
const cors = require("cors");
const { neon } = require("@neondatabase/serverless");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// ===============================
// NEON DATABASE CONNECTION
// ===============================

const connectionString =
  process.env.DATABASE_URL ||
  process.env.DATABASE_URL_DATABASE_URL ||
  process.env.DATABASE_URL_POSTGRES_URL ||
  process.env.KEEP_STORAGE_FOR_NOW_DATABASE_URL ||
  process.env.KEEP_STORAGE_FOR_NOW_POSTGRES_URL;

if (!connectionString) {
  console.error("Neon DATABASE_URL is missing!");
}

const sql = connectionString ? neon(connectionString) : null;

let tableReady = null;

async function connectDB() {
  if (!sql) {
    throw new Error("Neon database connection string is missing");
  }

  if (!tableReady) {
    tableReady = sql.query(`
      CREATE TABLE IF NOT EXISTS students (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT NOT NULL,
        department TEXT NOT NULL,
        year TEXT NOT NULL,
        gender TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `).catch((error) => {
      tableReady = null;
      throw error;
    });
  }

  await tableReady;
}

// Connect before API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Neon connection failed:", error.message);

    res.status(500).json({
      message: "Database connection failed"
    });
  }
});

// ===============================
// HOME ROUTE
// ===============================

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to StudentSphere API!",
    status: "Server is running successfully"
  });
});

// ===============================
// GET ALL STUDENTS
// ===============================

app.get("/api/students", async (req, res) => {
  try {
    const students = await sql.query(`
      SELECT
        id,
        name,
        email,
        phone,
        department,
        year,
        gender,
        created_at AS "createdAt"
      FROM students
      ORDER BY created_at DESC
    `);

    res.status(200).json(students);
  } catch (error) {
    console.error("Fetch students error:", error);

    res.status(500).json({
      message: "Failed to fetch students"
    });
  }
});

// ===============================
// GET STUDENT BY ID
// ===============================

app.get("/api/students/:id", async (req, res) => {
  try {
    const students = await sql.query(
      `SELECT id, name, email, phone, department, year, gender,
       created_at AS "createdAt"
       FROM students WHERE id = $1`,
      [req.params.id]
    );

    if (students.length === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json(students[0]);
  } catch (error) {
    console.error("Get student error:", error);

    res.status(500).json({
      message: "Failed to fetch student"
    });
  }
});

// ===============================
// ADD NEW STUDENT
// ===============================

app.post("/api/students", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      department,
      year,
      gender
    } = req.body;

    if (
      !name ||
      !email ||
      !phone ||
      !department ||
      !year ||
      !gender
    ) {
      return res.status(400).json({
        message: "Please provide all student details"
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const existing = await sql.query(
      "SELECT id FROM students WHERE email = $1",
      [cleanEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Student email already exists"
      });
    }

    const id = "STU" + Date.now().toString().slice(-6);

    const result = await sql.query(
      `INSERT INTO students
       (id, name, email, phone, department, year, gender)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, email, phone, department, year, gender,
       created_at AS "createdAt"`,
      [
        id,
        name.trim(),
        cleanEmail,
        phone,
        department,
        year,
        gender
      ]
    );

    res.status(201).json({
      message: "Student registered successfully",
      student: result[0]
    });
  } catch (error) {
    console.error("Add student error:", error);

    res.status(500).json({
      message: "Failed to register student"
    });
  }
});

// ===============================
// UPDATE STUDENT
// ===============================

app.put("/api/students/:id", async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      department,
      year,
      gender
    } = req.body;

    const result = await sql.query(
      `UPDATE students
       SET name = $1,
           email = $2,
           phone = $3,
           department = $4,
           year = $5,
           gender = $6
       WHERE id = $7
       RETURNING id, name, email, phone, department, year, gender,
       created_at AS "createdAt"`,
      [
        name,
        email.trim().toLowerCase(),
        phone,
        department,
        year,
        gender,
        req.params.id
      ]
    );

    if (result.length === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json({
      message: "Student updated successfully",
      student: result[0]
    });
  } catch (error) {
    console.error("Update student error:", error);

    res.status(500).json({
      message: "Failed to update student"
    });
  }
});

// ===============================
// DELETE STUDENT
// ===============================

app.delete("/api/students/:id", async (req, res) => {
  try {
    const result = await sql.query(
      "DELETE FROM students WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.length === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json({
      message: "Student deleted successfully"
    });
  } catch (error) {
    console.error("Delete student error:", error);

    res.status(500).json({
      message: "Failed to delete student"
    });
  }
});

// ===============================
// LOCAL SERVER + VERCEL EXPORT
// ===============================

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(
      `StudentSphere API running at http://localhost:${PORT}`
    );
  });
}

module.exports = app;
