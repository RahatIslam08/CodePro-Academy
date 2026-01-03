const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Message = require('../models/Message');
const ChatRoom = require('../models/ChatRoom');

// Helper function to get user from either User or Teacher model
const getUserById = async (userId) => {
  let user = await User.findById(userId).select('-password');
  if (!user) {
    user = await Teacher.findById(userId).select('-password');
  }
  return user;
};

// Socket authentication middleware
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');

    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from token
    const user = await getUserById(decoded.user.id);
    
    if (!user) {
      return next(new Error('Authentication error: User not found'));
    }

    // Attach user to socket
    socket.userId = user._id.toString();
    socket.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar
    };

    next();
  } catch (error) {
    console.error('Socket authentication error:', error);
    next(new Error('Authentication error: Invalid token'));
  }
};

// Initialize socket.io chat handler
const initializeChatSocket = (io) => {
  // Apply authentication middleware
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.user.name} (${socket.userId})`);

    // Join room
    socket.on('joinRoom', async (roomId) => {
      try {
        // Verify user is a member of the room
        const room = await ChatRoom.findById(roomId);
        if (!room) {
          socket.emit('error', { message: 'Room not found' });
          return;
        }

        if (!room.isMember(socket.userId)) {
          socket.emit('error', { message: 'Access denied. You are not a member of this room.' });
          return;
        }

        // Leave any previous rooms
        const previousRooms = Array.from(socket.rooms).filter(room => room !== socket.id);
        previousRooms.forEach(room => socket.leave(room));

        // Join the new room
        socket.join(roomId);
        socket.currentRoom = roomId;

        console.log(`👤 User ${socket.user.name} joined room ${roomId}`);

        // Notify others in the room
        socket.to(roomId).emit('userJoined', {
          userId: socket.userId,
          userName: socket.user.name
        });
      } catch (error) {
        console.error('Join room error:', error);
        socket.emit('error', { message: 'Failed to join room' });
      }
    });

    // Send message
    socket.on('sendMessage', async (data) => {
      try {
        const { roomId, text } = data;

        if (!roomId || !text || !text.trim()) {
          socket.emit('error', { message: 'Room ID and text are required' });
          return;
        }

        // Verify user is in the room
        if (!socket.rooms.has(roomId)) {
          socket.emit('error', { message: 'You must join the room first' });
          return;
        }

        // Verify user is a member of the room
        const room = await ChatRoom.findById(roomId);
        if (!room || !room.isMember(socket.userId)) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }

        // Determine sender model
        const user = await User.findById(socket.userId);
        const senderModel = user ? 'User' : 'Teacher';

        // Create message
        const message = await Message.create({
          chatRoomId: roomId,
          sender: socket.userId,
          senderModel,
          text: text.trim()
        });

        // Populate sender
        await message.populate('sender', 'name email role avatar');

        // Update room's last message
        room.lastMessage = message._id;
        room.lastMessageAt = new Date();
        await room.save();

        // Broadcast message to all users in the room
        io.to(roomId).emit('newMessage', {
          message: {
            _id: message._id,
            chatRoomId: message.chatRoomId,
            sender: {
              _id: message.sender._id,
              name: message.sender.name,
              email: message.sender.email,
              role: message.sender.role,
              avatar: message.sender.avatar
            },
            text: message.text,
            createdAt: message.createdAt,
            updatedAt: message.updatedAt
          }
        });

        console.log(`💬 Message sent in room ${roomId} by ${socket.user.name}`);
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      try {
        const { roomId, isTyping } = data;

        if (!roomId) {
          return;
        }

        // Only emit to others in the room
        socket.to(roomId).emit('typing', {
          userId: socket.userId,
          userName: socket.user.name,
          isTyping: isTyping || false
        });
      } catch (error) {
        console.error('Typing indicator error:', error);
      }
    });

    // Leave room
    socket.on('leaveRoom', (roomId) => {
      socket.leave(roomId);
      socket.currentRoom = null;
      console.log(`👋 User ${socket.user.name} left room ${roomId}`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.user.name} (${socket.userId})`);
    });
  });
};

module.exports = initializeChatSocket;

