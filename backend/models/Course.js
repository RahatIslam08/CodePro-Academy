const mongoose = require("mongoose");

/* -------------------- LESSON SCHEMA -------------------- */
const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  videoUrl: { type: String }, // URL of hosted or embedded video
});

/* -------------------- TOPIC SCHEMA -------------------- */
const topicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  lessons: [lessonSchema], 
});

/* -------------------- COURSE SCHEMA -------------------- */
const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, default: 0 },
    category: { type: String, required: true },
    thumbnail: { type: String },

    /* Teacher who created this course */
    teacher: { 
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true 
    },

    /* All topics & lessons inside the course */
    topics: [topicSchema],  
  },
  { timestamps: true }
);

/* Index for faster searching */
courseSchema.index({ teacher: 1 });
courseSchema.index({ category: 1 });

module.exports = mongoose.model("Course", courseSchema);
