
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

const DATA_FILE = path.join(__dirname, "students.json");

// Middleware
app.use(cors());
app.use(express.json());

// Read student records
function getStudents() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    return [];
  }
}

// Save student records
function saveStudents(students) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2));
}

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to StudentSphere API!",
    status: "Server is running successfully",
  });
});

// GET all students
app.get("/api/students", (req, res) => {
  res.json(getStudents());
});

// GET student by ID
app.get("/api/students/:id", (req, res) => {
  const student = getStudents().find(
    (s) => s.id === req.params.id
  );

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  res.json(student);
});

// ADD student
app.post("/api/students", (req, res) => {
  const { name, email, phone, department, year, gender } = req.body;

  if (!name || !email || !phone || !department || !year || !gender) {
    return res.status(400).json({
      message: "Please provide all student details",
    });
  }

  const students = getStudents();

  const newStudent = {
    id: "STU" + Date.now().toString().slice(-6),
    name,
    email,
    phone,
    department,
    year,
    gender,
    createdAt: new Date().toISOString(),
  };

  students.push(newStudent);
  saveStudents(students);

  res.status(201).json({
    message: "Student registered successfully",
    student: newStudent,
  });
});

// UPDATE student
app.put("/api/students/:id", (req, res) => {
  const students = getStudents();

  const index = students.findIndex(
    (s) => s.id === req.params.id
  );

  if (index === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  students[index] = {
    ...students[index],
    ...req.body,
    id: students[index].id,
  };

  saveStudents(students);

  res.json({
    message: "Student updated successfully",
    student: students[index],
  });
});

// DELETE student
app.delete("/api/students/:id", (req, res) => {
  const students = getStudents();

  const updatedStudents = students.filter(
    (s) => s.id !== req.params.id
  );

  if (updatedStudents.length === students.length) {
    return res.status(404).json({ message: "Student not found" });
  }

  saveStudents(updatedStudents);

  res.json({ message: "Student deleted successfully" });
});

// Start server
app.listen(PORT, () => {
  console.log(`StudentSphere API running at http://localhost:${PORT}`);
});
