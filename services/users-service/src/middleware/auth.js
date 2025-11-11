const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    // Check for token in headers (from API Gateway)
    const authHeader = req.headers.authorization;
    const userIdHeader = req.headers['x-user-id'];
    const userEmailHeader = req.headers['x-user-email'];
    const userRoleHeader = req.headers['x-user-role'];
    
    // If headers from API Gateway are present, use them
    if (userIdHeader && userEmailHeader) {
      req.user = {
        userId: userIdHeader,
        email: userEmailHeader,
        role: userRoleHeader || 'user'
      };
      return next();
    }
    
    // Otherwise, verify JWT token directly
    if (!authHeader) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'No token provided',
        code: 'NO_TOKEN'
      });
    }

    const token = authHeader.split(' ')[1]; // Bearer TOKEN
    
    if (!token) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Invalid token format',
        code: 'INVALID_TOKEN_FORMAT'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verify user still exists and is active
    const user = await User.findByPk(decoded.userId);
    if (!user || user.status !== 'active') {
      return res.status(401).json({
        error: 'Access denied',
        message: 'User account is not active',
        code: 'INACTIVE_USER'
      });
    }
    
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role
    };
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }

    return res.status(500).json({
      error: 'Internal server error',
      message: 'Authentication error',
      code: 'AUTH_ERROR'
    });
  }
};

module.exports = authMiddleware;