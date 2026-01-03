const express = require('express');
const router = express.Router();
const Payment = require("../models/Payment");
const Course = require("../models/Course");
const User = require("../models/User");
const { v4: uuidv4 } = require("uuid"); // Install via: npm install uuid
const axios = require("axios"); // Install via: npm install axios
const { auth } = require('../middleware/auth');
// Placeholder routes - will be implemented in next steps
router.post('/init', auth ,async (req, res) => {
  const { courseId } = req.body;
  console.log(req.user)
  const userId = req.user._id;

  try {
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    // 1. Generate a unique Transaction ID for Amaarpay
    const tran_id = uuidv4(); 

    // 2. Create the Payment Document (Pending)
    const newPayment = await Payment.create({
      user: userId,
      course: courseId,
      amount: course.price,
      transactionId: tran_id,
      status: "Pending",
    });

    // 3. Prepare Amaarpay Payload
    const paymentData = {
      store_id: "aamarpaytest", // Get from Amaarpay
      signature_key: "dbb74894e82415a2f7ff0ec3a97e4183", // Get from Amaarpay
      cus_name: req.user.name,
      cus_email: req.user.email,
      cus_phone: "01700000000", // You might need to add phone to User schema
      amount: course.price,
      tran_id: tran_id,
      currency: "BDT",
      success_url: `http://localhost:8080/api/payment/success/${tran_id}`,
      fail_url: "http://localhost:8080/api/payment/fail",
      cancel_url: "http://localhost:8080/api/payment/cancel",
      desc: `Payment for course: ${course.title}`,
      type: "json", // Important to get JSON response
    };

    // 4. Hit Amaarpay API
    const { data } = await axios.post(
      "https://sandbox.aamarpay.com/jsonpost.php", // Use live URL for production
      paymentData
    );

    if (data.result === "true") {
      // Send the payment URL to frontend so they can redirect the user
      return res.status(200).json({ url: data.payment_url });
    } else {
      return res.status(400).json({ message: "Payment Gateway Error", data });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
} );


router.post('/success/:tran_id',async (req, res) => {
  const { tran_id } = req.params;
  
  // Amaarpay sends data in req.body on POST callback
  const { val_id } = req.body; 

  try {
    // 1. Find the pending payment
    const payment = await Payment.findOne({ transactionId: tran_id });
    if (!payment) return res.redirect("http://localhost:3000/payment-fail");

    // 2. Update Payment Status
    payment.status = "Success";
    payment.validationId = val_id;
    await payment.save();

    // 3. Find the User and Enroll them
    const user = await User.findById(payment.user);
    
    // Check if already enrolled to avoid duplicates
    if (!user.isEnrolledIn(payment.course)) {
      user.enrolledCourses.push({
        course: payment.course,
        enrolledAt: new Date(),
        progress: 0,
      });
      await user.save();
    }

    // 4. Redirect user to frontend "Thank You" page
    return res.redirect(`http://localhost:3000/course/${payment.course}`);

  } catch (error) {
    console.error(error);
    return res.redirect("http://localhost:3000/payment-fail");
  }
} );

module.exports = router;