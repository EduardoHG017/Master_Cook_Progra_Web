const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: errors.array()
    });
  }
  next();
};

// Login validation
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  handleValidationErrors
];

// Register validation
const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('firstName')
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('Last name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Valid phone number is required'),
  handleValidationErrors
];

// Profile update validation
const profileUpdateValidation = [
  body('firstName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('Last name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Valid phone number is required'),
  handleValidationErrors
];

// Proxy configuration for users service
const usersServiceProxy = createProxyMiddleware({
  target: process.env.USERS_SERVICE_URL || 'http://localhost:3001',
  changeOrigin: true,
  pathRewrite: {
    '^/api/v1/auth': '/api/auth',
    '^/api/v1/users': '/api/users'
  },
  onError: (err, req, res) => {
    console.error('Users service proxy error:', err.message);
    res.status(503).json({
      error: 'Users service unavailable',
      message: 'The users service is currently unavailable. Please try again later.',
      code: 'SERVICE_UNAVAILABLE'
    });
  },
  onProxyReq: (proxyReq, req, res) => {
    // Add request ID header for tracing
    if (req.requestId) {
      proxyReq.setHeader('x-request-id', req.requestId);
    }
    
    // Add user context for authenticated requests
    if (req.user) {
      proxyReq.setHeader('x-user-id', req.user.userId);
      proxyReq.setHeader('x-user-email', req.user.email);
      proxyReq.setHeader('x-user-role', req.user.role || 'user');
    }
  },
  onProxyRes: (proxyRes, req, res) => {
    // Add CORS headers if not present
    if (!proxyRes.headers['access-control-allow-origin']) {
      proxyRes.headers['access-control-allow-origin'] = process.env.CORS_ORIGIN || 'http://localhost:5173';
    }
  }
});

// Authentication routes (public)
router.post('/login', loginValidation, usersServiceProxy);
router.post('/register', registerValidation, usersServiceProxy);
router.post('/logout', usersServiceProxy);
router.post('/refresh-token', usersServiceProxy);
router.post('/forgot-password', 
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  handleValidationErrors,
  usersServiceProxy
);
router.post('/reset-password', 
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  handleValidationErrors,
  usersServiceProxy
);

// User profile routes (authenticated)
router.get('/profile', usersServiceProxy);
router.put('/profile', profileUpdateValidation, usersServiceProxy);
router.delete('/profile', usersServiceProxy);
router.post('/change-password', 
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long'),
  handleValidationErrors,
  usersServiceProxy
);

// Admin routes (if needed)
router.get('/admin/users', usersServiceProxy);
router.get('/admin/users/:id', usersServiceProxy);
router.put('/admin/users/:id', usersServiceProxy);
router.delete('/admin/users/:id', usersServiceProxy);

module.exports = router;