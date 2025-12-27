const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Check for admin login
    if (role === 'admin') {
      if (email === 'admin@admin.com' && password === 'admin123') {
        const token = jwt.sign(
          { userId: 'admin', role: 'admin' },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );
        return res.json({ token, user: { email, role } });
      }
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    // Student login
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(401).json({ message: 'Student not found' });
    }

    // Simple password check for students
    if (password !== 'student123') {
      return res.status(401).json({ message: 'Invalid password' });
    }

    const token = jwt.sign(
      { userId: student._id, role: 'student' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        email: student.email,
        role: 'student',
        studentData: student
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Verify token
router.get('/verify', auth, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      return res.json({ user: { email: 'admin@admin.com', role: 'admin' } });
    }

    const student = await Student.findById(req.user._id);
    res.json({
      user: {
        email: student.email,
        role: 'student',
        studentData: student
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;