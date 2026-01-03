const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    /* ------------ BASIC PROFILE -------------- */
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    /* ------------ ROLE MANAGEMENT -------------- */
    role: {
      type: String,
      enum: ['student', 'teacher', 'admin'],
      default: 'student',
    },

    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      maxlength: 500,
      default: '',
    },
    skills: [
      {
        type: String,
        trim: true,
      },
    ],

    /* ------------ COURSE ENROLLMENTS -------------- */
    enrolledCourses: [
      {
        course: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Course',
        },
        enrolledAt: {
          type: Date,
          default: Date.now,
        },
        progress: {
          type: Number,
          default: 0,
          min: 0,
          max: 100,
        },
        completedLessons: [
          {
            type: String, // storing lesson _id as string (embedded lessons don't exist as a model)
          },
        ],
        quizScores: [
          {
            quizId: String,
            score: Number,
            completedAt: Date,
          },
        ],
      },
    ],

    /* ------------ TEACHER’S OWN COURSES -------------- */
    teachingCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
      },
    ],

    /* ------------ ACCOUNT STATUS -------------- */
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: String,
    resetPasswordToken: String,
    resetPasswordExpires: Date,

    /* ------------ ACTIVITY TRACKING -------------- */
    lastLogin: {
      type: Date,
      default: Date.now,
    },

    /* ------------ USER PREFERENCES -------------- */
    preferences: {
      theme: {
        type: String,
        enum: ['light', 'dark', 'auto'],
        default: 'auto',
      },
      notifications: {
        email: {
          type: Boolean,
          default: true,
        },
        push: {
          type: Boolean,
          default: true,
        },
      },
      language: {
        type: String,
        default: 'en',
      },
    },
  },
  { timestamps: true }
);

/* Indexes for performance */
UserSchema.index({ role: 1 });
UserSchema.index({ 'enrolledCourses.course': 1 });

/* ---------------------- VIRTUAL PROFILE ---------------------- */
UserSchema.virtual('profile').get(function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    avatar: this.avatar,
    bio: this.bio,
    skills: this.skills,
    enrolledCoursesCount: this.enrolledCourses ? this.enrolledCourses.length : 0,
    teachingCoursesCount: this.teachingCourses ? this.teachingCourses.length : 0,
    isVerified: this.isVerified,
    createdAt: this.createdAt,
  };
});

/* ---------------------- METHODS ---------------------- */
UserSchema.methods.isEnrolledIn = function (courseId) {
  return this.enrolledCourses.some(
    (enrollment) => enrollment.course.toString() === courseId.toString()
  );
};

UserSchema.methods.getCourseProgress = function (courseId) {
  const enrollment = this.enrolledCourses.find(
    (enrollment) => enrollment.course.toString() === courseId.toString()
  );
  return enrollment ? enrollment.progress : 0;
};

UserSchema.methods.updateCourseProgress = function (courseId, progress) {
  const enrollment = this.enrolledCourses.find(
    (enrollment) => enrollment.course.toString() === courseId.toString()
  );

  if (enrollment) {
    enrollment.progress = Math.min(100, Math.max(0, progress));
    return this.save();
  }
  return Promise.reject(new Error('User not enrolled in this course'));
};

UserSchema.methods.isTeacher = function () {
  return this.role === 'teacher' || this.role === 'admin';
};

UserSchema.methods.isAdmin = function () {
  return this.role === 'admin';
};

/* Ensure virtual fields show in JSON */
UserSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('User', UserSchema);
