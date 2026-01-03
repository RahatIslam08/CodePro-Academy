const express = require("express");
const router = express.Router();
const teacherController = require("../controllers/teacherController");
const { auth, teacherAuth } = require("../middleware/auth");
const upload = require("../utils/multerConfig");
router.use(auth); // allows all logged-in users



// Protect all routes




router.get("/courses", teacherController.getCourses);
router.get("/students", teacherController.getStudents);
router.get("/revenue", teacherController.getRevenue);
router.post("/courses", auth, upload.any(), teacherController.createCourse);

// Group the routes for /profile
router.route('/profile')
  .get(auth, teacherController.getTeacherProfile)
  .put(auth, teacherController.updateTeacherProfile);

module.exports = router;
