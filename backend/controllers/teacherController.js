const Course = require("../models/Course");
const User = require("../models/User");

// Get teacher courses
exports.getCourses = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const courses = await Course.find({ instructorId: teacherId });
    res.status(200).json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch courses" });
  }
};

// Get students enrolled in teacher's courses
exports.getStudents = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const courses = await Course.find({ instructorId: teacherId }).select("_id students");

    const studentIds = [];
    courses.forEach(course => {
      course.students.forEach(s => {
        if (!studentIds.includes(s.toString())) studentIds.push(s.toString());
      });
    });

    const students = await User.find({ _id: { $in: studentIds } }).select("name email");
    res.status(200).json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch students" });
  }
};

// Get total revenue
exports.getRevenue = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const courses = await Course.find({ instructorId: teacherId }).select("price students");

    let revenue = 0;
    courses.forEach(course => {
      revenue += (course.price || 0) * (course.students.length || 0);
    });

    res.status(200).json({ revenue });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to calculate revenue" });
  }
};


exports.createCourse = async (req, res) => {
  console.log("hello");
  try {
    // 1. Check if courseData exists
    if (!req.body.courseData) {
      return res.status(400).json({ message: "No course data provided" });
    }

    // 2. Parse the JSON string sent from frontend
    let parsedData;
    try {
      parsedData = JSON.parse(req.body.courseData);
    } catch (err) {
      return res.status(400).json({ message: "Invalid JSON data" });
    }

    const { title, description, price, category, thumbnail, topics } = parsedData;

    // 3. Map uploaded files to specific lessons
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        const parts = file.fieldname.split("_");
        
        if (parts.length === 3 && parts[0] === "video") {
          const topicIndex = parseInt(parts[1]);
          const lessonIndex = parseInt(parts[2]);

          if (topics[topicIndex] && topics[topicIndex].lessons[lessonIndex]) {
            topics[topicIndex].lessons[lessonIndex].videoUrl = `/uploads/${file.filename}`;
          }
        }
      });
    }

    // 4. Create and Save Course
    const newCourse = new Course({
      title,
      description,
      price,
      category,
      thumbnail,
      topics,
      teacher: req.user._id, // <--- ADD THIS LINE (Fixes the validation error)
    });

    const savedCourse = await newCourse.save();

    // Optional: Add course to teacher's teachingCourses array
    const User = require('../models/User'); // Ensure User model is imported
    await User.findByIdAndUpdate(req.user._id, {
        $push: { teachingCourses: savedCourse._id }
    });

    res.status(201).json({
      message: "Course created successfully",
      course: savedCourse,
    });

  } catch (error) {
    console.error("Error creating course:", error);
    res.status(500).json({ 
      message: "Internal Server Error", 
      error: error.message 
    });
  }
};


// @desc    Get teacher profile data
// @route   GET /api/teacher/profile
// @access  Private (Teacher)
 exports.getTeacherProfile = async (req, res) => {
  try {
    // req.user._id comes from the auth middleware
    const teacher = await User.findById(req.user._id).select('-password');

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json({
      success: true,
      teacher: {
        name: teacher.name,
        email: teacher.email,
        contactNumber: teacher.contactNumber || "", // Handle if undefined
        bio: teacher.bio || "",
        avatar: teacher.avatar
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update teacher profile data
// @route   PUT /api/teacher/profile
// @access  Private (Teacher)
exports.updateTeacherProfile = async (req, res) => {
  try {
    const { name, email, contactNumber, bio } = req.body;

    const teacher = await User.findById(req.user._id);

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    // Update fields if they are provided
    teacher.name = name || teacher.name;
    teacher.email = email || teacher.email;
    teacher.contactNumber = contactNumber || teacher.contactNumber;
    teacher.bio = bio || teacher.bio;

    const updatedTeacher = await teacher.save();

    res.json({
      success: true,
      teacher: {
        name: updatedTeacher.name,
        email: updatedTeacher.email,
        contactNumber: updatedTeacher.contactNumber,
        bio: updatedTeacher.bio,
        avatar: updatedTeacher.avatar
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};