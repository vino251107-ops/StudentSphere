
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

require("dns").setDefaultResultOrder("ipv4first");
require("dotenv").config();

const app = express();

// ===============================
// MIDDLEWARE
// ===============================

app.use(cors());
app.use(express.json());

// ===============================
// MONGODB CONNECTION
// ===============================

let dbConnectPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is missing");
  }

  if (!dbConnectPromise) {
    dbConnectPromise = mongoose.connect(
      process.env.MONGODB_URI,
      {
        serverSelectionTimeoutMS: 15000
      }
    ).catch((error) => {
      dbConnectPromise = null;
      throw error;
    });
  }

  await dbConnectPromise;
}

// Connect to MongoDB before API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection failed:", error);

    res.status(500).json({
      message: "Database connection failed"
    });
  }
});

// ===============================
// STUDENT DATABASE SCHEMA
// ===============================

const studentSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      required: true
    },
    department: {
      type: String,
      required: true
    },
    year: {
      type: String,
      required: true
    },
    gender: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false
  }
);

const Student =
  mongoose.models.Student ||
  mongoose.model("Student", studentSchema);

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
    const students = await Student.find().sort({
      createdAt: -1
    });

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
    const student = await Student.findOne({
      id: req.params.id
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json(student);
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

    const existingStudent = await Student.findOne({
      email: email.trim().toLowerCase()
    });

    if (existingStudent) {
      return res.status(409).json({
        message: "Student email already exists"
      });
    }

    const newStudent = await Student.create({
      id: "STU" + Date.now().toString().slice(-6),
      name,
      email,
      phone,
      department,
      year,
      gender
    });

    res.status(201).json({
      message: "Student registered successfully",
      student: newStudent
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

    const updatedStudent = await Student.findOneAndUpdate(
      {
        id: req.params.id
      },
      {
        name,
        email,
        phone,
        department,
        year,
        gender
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedStudent) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.status(200).json({
      message: "Student updated successfully",
      student: updatedStudent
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
    const deletedStudent = await Student.findOneAndDelete({
      id: req.params.id
    });

    if (!deletedStudent) {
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
