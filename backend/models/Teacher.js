const mongoose = require('mongoose');

const TeacherSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    default: 'teacher'
  },
  avatar: {
    type: String,
    default: ''
  },
  bio: {
    type: String,
    maxlength: 500,
    default: ''
  },
  skills: [{
    type: String,
    trim: true
  }],
  department: {
    type: String,
    maxlength: 500,
    default: 'IT'
  },
  
}, {
  timestamps: true
});

// Index for better query performance
// Note: email index is already created by unique: true, so we don't need to duplicate it
TeacherSchema.index({ role: 1 });


// Virtual for getting user's full profile
TeacherSchema.virtual('profile').get(function() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    avatar: this.avatar,
    bio: this.bio,
    skills: this.skills,
    department:this.department,
    createdAt: this.createdAt
  };
});

// Method to check if user can access teacher features
TeacherSchema.methods.isTeacher = function() {
  return this.role === 'teacher' || this.role === 'admin';
};

// Method to check if user can access admin features
TeacherSchema.methods.isAdmin = function() {
  return this.role === 'admin';
};

module.exports = mongoose.model('Teacher', TeacherSchema);
