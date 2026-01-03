const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const { auth, teacherAuth } = require('../middleware/auth');

// GET /api/courses - Get all courses
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('teacherId', 'name email')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      data: courses
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch courses',
      error: error.message
    });
  }
});

// GET /api/courses/:id - Get course details including lessons
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacherId', 'name email avatar');
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch course',
      error: error.message
    });
  }
});

// POST /api/courses - Create a new course (teacher only)
router.post('/', teacherAuth, async (req, res) => {
  try {
    const { title, description, category, thumbnail, lessons, price } = req.body;
    
    // Validate required fields
    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and category are required'
      });
    }
    
    // Validate category
    const validCategories = ['Frontend', 'Backend', 'Full Stack', 'UI', 'Data Science'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Category must be one of: ${validCategories.join(', ')}`
      });
    }
    
    // Create course
    const course = new Course({
      title,
      description,
      category,
      thumbnail: thumbnail || '',
      lessons: lessons || [],
      price: price || 0,
      teacherId: req.userId
    });
    
    await course.save();
    
    // Populate teacher info before sending response
    await course.populate('teacherId', 'name email');
    
    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: course
    });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create course',
      error: error.message
    });
  }
});

module.exports = router;
