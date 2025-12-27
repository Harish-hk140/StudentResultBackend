const express = require('express');
const Student = require('../models/Student');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all students (Admin only)
router.get('/', auth, adminAuth, async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get student by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add new student (Admin only)
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    const { name, email, rollNumber, math, science, english, history } = req.body;

    // Check if student already exists
    const existingStudent = await Student.findOne({
      $or: [{ email }, { rollNumber }]
    });

    if (existingStudent) {
      return res.status(400).json({ 
        message: 'Student with this email or roll number already exists' 
      });
    }

    const student = new Student({
      name,
      email,
      rollNumber,
      math: parseInt(math),
      science: parseInt(science),
      english: parseInt(english),
      history: parseInt(history)
    });

    await student.save();
    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update student (Admin only)
router.put('/:id', auth, adminAuth, async (req, res) => {
  try {
    const { name, email, rollNumber, math, science, english, history } = req.body;

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        name,
        email,
        rollNumber,
        math: parseInt(math),
        science: parseInt(science),
        english: parseInt(english),
        history: parseInt(history)
      },
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete student (Admin only)
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;