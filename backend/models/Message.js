const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  chatRoomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatRoom',
    required: true,
    index: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'senderModel', // Dynamic reference based on senderModel field
    required: true
  },
  senderModel: {
    type: String,
    enum: ['User', 'Teacher'],
    required: true,
    default: 'User'
  },
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 5000
  },
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'readBy.userModel' // Dynamic reference for read receipts
    },
    userModel: {
      type: String,
      enum: ['User', 'Teacher'],
      default: 'User'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
MessageSchema.index({ chatRoomId: 1, createdAt: -1 });
MessageSchema.index({ sender: 1 });

/* ---------------------- METHODS ---------------------- */

/**
 * Marks the message as read by a specific user.
 * @param {ObjectId} userId - The ID of the user reading the message
 * @param {String} userModelType - 'User' or 'Teacher' (Defaults to 'User')
 */
MessageSchema.methods.markAsRead = function(userId, userModelType) {
  // Check if this user has already read the message
  const alreadyRead = this.readBy.some(
    read => read.user.toString() === userId.toString()
  );
  
  if (!alreadyRead) {
    this.readBy.push({
      user: userId,
      // CRITICAL FIX: Use the provided model type, or default to User
      userModel: userModelType || 'User', 
      readAt: new Date()
    });
    return this.save();
  }
  
  return Promise.resolve(this);
};

module.exports = mongoose.model('Message', MessageSchema);