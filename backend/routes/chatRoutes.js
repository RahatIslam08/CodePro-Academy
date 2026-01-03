const express = require('express');
const jwt = require('jsonwebtoken');
const ChatRoom = require('../models/ChatRoom');
const Message = require('../models/Message');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const router = express.Router();

/* ==============================================
   1. HELPER FUNCTIONS
============================================== */

// Helper to find a person in EITHER the User or Teacher collection
const getUserById = async (userId) => {
  let user = await User.findById(userId).select('-password');
  if (!user) {
    user = await Teacher.findById(userId).select('-password');
  }
  return user;
};

/* ==============================================
   2. MIDDLEWARE
============================================== */

// Custom Auth Middleware: Checks both User and Teacher collections
const chatAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Use the helper to find the user regardless of their role
    const user = await getUserById(decoded.user.id);
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'Token is not valid' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Chat auth error:', error);
    res.status(401).json({ success: false, message: 'Token is not valid' });
  }
};

/* ==============================================
   3. ROUTES
============================================== */

// @route   POST /api/chat/room
// @desc    Create or get a room between two users (Fixes Teacher/Student visibility)
// @access  Private
router.post('/room', chatAuth, async (req, res) => {
  try {
    const { otherUserId } = req.body;
    const currentUserId = req.user._id;

    if (!otherUserId) {
      return res.status(400).json({ success: false, message: 'Other user ID is required' });
    }

    if (currentUserId.toString() === otherUserId.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot create a room with yourself' });
    }

    // 1. Verify that the other user exists (checks both collections)
    const otherUser = await getUserById(otherUserId);
    if (!otherUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // 2. Find or create room
    const room = await ChatRoom.findOrCreateRoom(currentUserId, otherUserId);

    // 3. Respond with the manually fetched user details
    // (We don't rely on populate here because it might fail across collections)
    res.json({
      success: true,
      room: {
        _id: room._id,
        members: room.members,
        lastMessage: room.lastMessage,
        lastMessageAt: room.lastMessageAt,
        createdAt: room.createdAt,
        updatedAt: room.updatedAt
      },
      otherUser: {
        _id: otherUser._id,
        name: otherUser.name,
        email: otherUser.email,
        role: otherUser.role,
        avatar: otherUser.avatar
      }
    });
  } catch (error) {
    console.error('Create/get room error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/chat/rooms
// @desc    Get all rooms for the current user
// @access  Private
router.get('/rooms', chatAuth, async (req, res) => {
  try {
    const currentUserId = req.user._id.toString();

    // 1. Find rooms where current user is a member
    // Note: We DO NOT populate 'members' automatically because it fails for Teachers
    const rooms = await ChatRoom.find({
      members: req.user._id
    })
      .populate('lastMessage') // This works if Message model uses refPath
      .sort({ lastMessageAt: -1, updatedAt: -1 });

    // 2. Manually fetch details for the "other" person in each room
    const formattedRooms = await Promise.all(rooms.map(async (room) => {
      // Find the member ID that isn't me
      const otherMemberId = room.members.find(
        memberId => memberId.toString() !== currentUserId
      );

      // Fetch that person's details
      let otherUserDetails = null;
      if (otherMemberId) {
        otherUserDetails = await getUserById(otherMemberId);
      }

      // Handle Deleted Users
      if (!otherUserDetails) {
        return {
          _id: room._id,
          otherUser: {
            _id: "deleted_" + room._id,
            name: "Deleted User",
            email: "",
            role: "unknown",
            avatar: ""
          },
          lastMessage: room.lastMessage,
          lastMessageAt: room.lastMessageAt,
          createdAt: room.createdAt,
          updatedAt: room.updatedAt
        };
      }

      // Valid User Found
      return {
        _id: room._id,
        otherUser: {
          _id: otherUserDetails._id,
          name: otherUserDetails.name,
          email: otherUserDetails.email,
          role: otherUserDetails.role,
          avatar: otherUserDetails.avatar
        },
        lastMessage: room.lastMessage,
        lastMessageAt: room.lastMessageAt,
        createdAt: room.createdAt,
        updatedAt: room.updatedAt
      };
    }));

    res.json({
      success: true,
      rooms: formattedRooms
    });

  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/chat/messages/:roomId
// @desc    Fetch messages for a room
// @access  Private
router.get('/messages/:roomId', chatAuth, async (req, res) => {
  try {
    const { roomId } = req.params;
    const currentUserId = req.user._id;

    const room = await ChatRoom.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    // Check membership
    if (!room.members.some(m => m.toString() === currentUserId.toString())) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const messages = await Message.find({
      chatRoomId: roomId,
      isDeleted: false
    })
      .populate('sender', 'name email role avatar') // Works if Message model has refPath: 'senderModel'
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      messages
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/chat/message
// @desc    Save a message in DB
// @access  Private
router.post('/message', chatAuth, async (req, res) => {
  try {
    const { chatRoomId, text } = req.body;
    const currentUserId = req.user._id;

    if (!chatRoomId || !text) {
      return res.status(400).json({ success: false, message: 'Chat room ID and text are required' });
    }

    const room = await ChatRoom.findById(chatRoomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    if (!room.members.some(m => m.toString() === currentUserId.toString())) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Determine if sender is User or Teacher
    // (We check req.user.role assuming your models store role, otherwise check keys)
    const senderModel = (req.user.role === 'teacher' || req.user.department) ? 'Teacher' : 'User';

    const message = await Message.create({
      chatRoomId,
      sender: currentUserId,
      senderModel, // Essential for refPath to work
      text: text.trim()
    });

    // Populate sender for immediate return to frontend
    await message.populate('sender', 'name email role avatar');

    // Update room stats
    room.lastMessage = message._id;
    room.lastMessageAt = new Date();
    await room.save();

    res.json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Save message error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/chat/users
// @desc    Get all users (students and teachers) for chat list
// @access  Private
router.get('/users', chatAuth, async (req, res) => {
  try {
    const currentUserId = req.user._id;

    // Fetch Students
    const users = await User.find({ _id: { $ne: currentUserId } })
      .select('name email role avatar bio')
      .sort({ name: 1 });

    // Fetch Teachers
    const teachers = await Teacher.find({ _id: { $ne: currentUserId } })
      .select('name email role avatar bio department')
      .sort({ name: 1 });

    // Combine them into a single list
    const allUsers = [
      ...users.map(user => ({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        type: 'User'
      })),
      ...teachers.map(teacher => ({
        _id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        role: teacher.role,
        avatar: teacher.avatar,
        bio: teacher.bio,
        department: teacher.department,
        type: 'Teacher'
      }))
    ];

    res.json({
      success: true,
      users: allUsers
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;