const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3002;
const MONGO_URL = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/test1";

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect(MONGO_URL)
  .then(() => console.log("MongoDB connected for College ERP"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Student Schema
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rollNumber: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  dob: { type: Date, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  address: { type: String, required: true }
}, { timestamps: true });

const Student = mongoose.model("Student", studentSchema);

// CREATE Student
app.post("/api/students", async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// READ All Students
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// READ Single Student
app.get("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    res.status(400).json({ message: "Invalid ID" });
  }
});

// UPDATE Student
app.put("/api/students/:id", async (req, res) => {
  try {
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Student not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE Student
app.delete("/api/students/:id", async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Student not found" });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==========================================
// NEW ERP MODULES (Simplified for Beginners)
// ==========================================

// 1. ATTENDANCE MODULE
const attendanceSchema = new mongoose.Schema({
  rollNumber: { type: String, required: true },
  date: { type: String, required: true },
  status: { type: String, required: true } // 'Present' or 'Absent'
}, { timestamps: true });
const Attendance = mongoose.model("Attendance", attendanceSchema);

app.post("/api/attendance", async (req, res) => {
  try {
    const student = await Student.findOne({ rollNumber: req.body.rollNumber });
    if (!student) return res.status(404).json({ message: "Error: Student roll number not found in directory." });

    const record = await Attendance.create(req.body);
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get("/api/attendance/:rollNumber", async (req, res) => {
  try {
    const records = await Attendance.find({ rollNumber: req.params.rollNumber });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. FEES MODULE
const feeSchema = new mongoose.Schema({
  rollNumber: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, required: true } // 'Paid' or 'Pending'
}, { timestamps: true });
const Fee = mongoose.model("Fee", feeSchema);

app.post("/api/fees", async (req, res) => {
  try {
    const student = await Student.findOne({ rollNumber: req.body.rollNumber });
    if (!student) return res.status(404).json({ message: "Error: Student roll number not found in directory." });

    const fee = await Fee.create(req.body);
    res.status(201).json(fee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get("/api/fees/:rollNumber", async (req, res) => {
  try {
    const fees = await Fee.find({ rollNumber: req.params.rollNumber });
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/api/all-fees", async (req, res) => {
  try {
    const fees = await Fee.find().sort({ _id: -1 });
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. EXAMS & MARKS MODULE
const markSchema = new mongoose.Schema({
  rollNumber: { type: String, required: true },
  examName: { type: String, required: true },
  marksObtained: { type: Number, required: true },
  maxMarks: { type: Number, required: true }
}, { timestamps: true });
const Mark = mongoose.model("Mark", markSchema);

app.post("/api/marks", async (req, res) => {
  try {
    const student = await Student.findOne({ rollNumber: req.body.rollNumber });
    if (!student) return res.status(404).json({ message: "Error: Student roll number not found in directory." });

    const mark = await Mark.create(req.body);
    res.status(201).json(mark);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get("/api/marks/:rollNumber", async (req, res) => {
  try {
    const marks = await Mark.find({ rollNumber: req.params.rollNumber });
    res.json(marks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// SIMPLE LOGIN ENDPOINT
app.post("/api/login", async (req, res) => {
  const { username } = req.body;

  if (username.toLowerCase() === 'admin') {
    return res.json({ role: 'admin' });
  } else if (username.toLowerCase() === 'teacher') {
    return res.json({ role: 'teacher' });
  } else {
    // Check if it's a student roll number
    const student = await Student.findOne({ rollNumber: username });
    if (student) {
      return res.json({ role: 'student', rollNumber: student.rollNumber, name: student.name });
    } else {
      return res.status(404).json({ message: "Invalid credentials. Try 'admin', 'teacher', or a valid Roll Number." });
    }
  }
});

app.listen(PORT, () => console.log(`ERP Server running on http://localhost:${PORT}`));
