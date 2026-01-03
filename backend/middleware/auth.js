const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Teacher = require('../models/Teacher');

// Helper function to get user from either User or Teacher model
const getUserById = async (userId) => {
  let user = await User.findById(userId).select('-password');
  if (!user) {
    user = await Teacher.findById(userId).select('-password');
  }
  return user;
};

// Middleware to protect routes
// Supports token from Authorization header OR cookies
const auth = async (req, res, next) => {
  try {
    // Get token from header or cookies
    let token = req.header('Authorization')?.replace('Bearer ', '');
    
    // If no token in header, try cookies
    if (!token && req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token, authorization denied'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from either User or Teacher model
    const user = await getUserById(decoded.user.id);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Token is not valid'
      });
    }

    req.user = user;
    req.userId = user._id.toString();
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Token is not valid'
    });
  }
};

// Middleware to check if user is a teacher
const teacherAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {});
    
    if (!req.user.isTeacher()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Teacher role required.'
      });
    }
    
    next();
  } catch (error) {
    console.error('Teacher auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Middleware to check if user is an admin
const adminAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {});
    
    if (!req.user.isAdmin()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.'
      });
    }
    
    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Middleware to check if user owns a resource or is admin
const ownerOrAdminAuth = (resourceOwnerField = 'userId') => {
  return async (req, res, next) => {
    try {
      await auth(req, res, () => {});
      
      // Admin can access everything
      if (req.user.isAdmin()) {
        return next();
      }
      
      // Check if user owns the resource
      const resourceOwnerId = req.params[resourceOwnerField] || req.body[resourceOwnerField];
      
      if (req.user._id.toString() === resourceOwnerId) {
        return next();
      }
      
      res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify your own resources.'
      });
    } catch (error) {
      console.error('Owner or admin auth middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  };
};

module.exports = {
  auth,
  teacherAuth,
  adminAuth,
  ownerOrAdminAuth
};
