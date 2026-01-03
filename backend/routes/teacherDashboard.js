const express = require("express");
const router = express.Router();
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const User = require("../models/User");
const { auth, teacherAuth } = require("../middleware/auth");

/* ----------------------------------------------------------
   1️⃣ FETCH TEACHER COURSES
----------------------------------------------------------- */
router.get("/courses", auth, teacherAuth, async (req, res) => {
  try {
    const teacherId = req.user.id;

    const courses = await Course.find({ teacher: teacherId });

    const formattedCourses = await Promise.all(
      courses.map(async (course) => {
        const enrolledCount = await Enrollment.countDocuments({ course: course._id });

        return {
          id: course._id,
          title: course.title,
          level: course.level,
          price: course.price,
          enrolledStudentsCount: enrolledCount,
        };
      })
    );

    res.json({ courses: formattedCourses });
  } catch (err) {
    console.error("Error fetching teacher courses:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ----------------------------------------------------------
   2️⃣ FETCH STUDENTS WHO BOUGHT TEACHER'S COURSES
----------------------------------------------------------- */
router.get("/students", auth, teacherAuth, async (req, res) => {
  try {
    const teacherId = req.user.id;

    const enrollments = await Enrollment.find({ teacher: teacherId }).populate(
      "student",
      "name email"
    );

    const students = enrollments.map((en) => ({
      id: en._id,
      studentName: en.student?.name,
      email: en.student?.email,
      courseTitle: en.courseName,
    }));

    res.json({ students });
  } catch (err) {
    console.error("Error fetching students:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ----------------------------------------------------------
   3️⃣ REVENUE + TOTAL ENROLLMENTS
----------------------------------------------------------- */
router.get("/revenue", auth, teacherAuth, async (req, res) => {
  try {
    const teacherId = req.user.id;

    const enrollments = await Enrollment.find({ teacher: teacherId });

    const totalRevenue = enrollments.reduce(
      (sum, e) => sum + (e.price || 0),
      0
    );

    res.json({
      totalRevenue,
      totalEnrollments: enrollments.length,
    });
  } catch (err) {
    console.error("Error fetching revenue:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
