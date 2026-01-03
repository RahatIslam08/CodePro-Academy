const mongoose = require('mongoose');

const ChatRoomSchema = new mongoose.Schema({
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'membersModel',
    required: true
  }],
  membersModel: {
    type: String,
    enum: ['User', 'Teacher'],
    default: 'User'
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better query performance
ChatRoomSchema.index({ members: 1 });
ChatRoomSchema.index({ lastMessageAt: -1 });

// Method to check if a user is a member of the room
ChatRoomSchema.methods.isMember = function(userId) {
  return this.members.some(member => member.toString() === userId.toString());
};

// Static method to find or create a room between two users
ChatRoomSchema.statics.findOrCreateRoom = async function(userId1, userId2) {
  // Try to find existing room
  let room = await this.findOne({
    members: { $all: [userId1, userId2], $size: 2 }
  }).populate('members', 'name email role avatar');

  if (room) {
    return room;
  }

  // Create new room if not found
  room = await this.create({
    members: [userId1, userId2]
  });

  return await this.findById(room._id).populate('members', 'name email role avatar');
};

module.exports = mongoose.model('ChatRoom', ChatRoomSchema);

