const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Teacher = require('../models/Teacher');

const router = express.Router();

// Helper function to get user from either User or Teacher model
const getUserById = async (userId) => {
  let user = await User.findById(userId).select('-password');
  if (!user) {
    user = await Teacher.findById(userId).select('-password');
  }
  return user;
};

// @route   POST /api/auth/register
// @desc    Register a new student (force role = student)
// @access  Public
router.post('/register', [
  body('name', 'Name is required').not().isEmpty(),
  body('email', 'Please include a valid email').isEmail(),
  body('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new student
    user = new User({
      name,
      email,
      password: hashedPassword,
      role: 'student'  // 🔒 Force every registration to student
    });

    await user.save();

    const payload = { user: { id: user.id, role: user.role } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          success: true,
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          }
        });
      }
    );
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', [
  body('email', 'Please include a valid email').isEmail(),
  body('password', 'Password is required').exists()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;
    // Check if user exists
    let user = await User.findOne({ email });
let isTeacher = false;

if (!user) {
  user = await Teacher.findOne({ email });
  if (user) isTeacher = true;
}

if (!user) {
  return res.status(400).json({ success: false, message: 'Invalid credentials' });
}

    // Validate password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    const payload = { user: { id: user.id, role: user.role } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          success: true,
          token,
          user: {
          id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
         ...(isTeacher ? { department: user.department } : {}) // include department if teacher
      }

        });
      }
    );
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user (supports both User and Teacher models)
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    // req.user is already set by auth middleware and includes both User and Teacher
    // Just return the user object (password already excluded by middleware)
    const user = req.user;
    
    // Format response consistently
    const userData = {
      _id: user._id,
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar || '',
      bio: user.bio || '',
      skills: user.skills || [],
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    // Add teacher-specific fields if applicable
    if (user.department) {
      userData.department = user.department;
    }

    res.json({ 
      success: true, 
      user: userData 
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

router.post('/create-teacher', [
  body('name', 'Name is required').not().isEmpty(),
  body('email', 'Please include a valid email').isEmail(),
  body('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
  body('department', 'Please enter a department').isLength({ min: 2 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, department } = req.body;

    // Check if user already exists
    let user = await Teacher.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'Teacher already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new teacher
    user = new Teacher({
      name,
      email,
      password: hashedPassword,
      role: 'teacher',
      department: department || 'IT'
    });

    await user.save();

    const payload = { user: { id: user.id, role: user.role } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          success: true,
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department
          }
        });
      }
    );
  } catch (error) {
    console.error('Teacher creation error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;