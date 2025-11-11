const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { body, query, param, validationResult } = require('express-validator');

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

// Workshop creation validation
const createWorkshopValidation = [
  body('title')
    .isLength({ min: 3, max: 100 })
    .trim()
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .isLength({ min: 10, max: 1000 })
    .trim()
    .withMessage('Description must be between 10 and 1000 characters'),
  body('chef')
    .isLength({ min: 2, max: 100 })
    .trim()
    .withMessage('Chef name must be between 2 and 100 characters'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('maxCapacity')
    .isInt({ min: 1, max: 100 })
    .withMessage('Max capacity must be between 1 and 100'),
  body('duration')
    .isInt({ min: 30, max: 480 })
    .withMessage('Duration must be between 30 and 480 minutes'),
  body('level')
    .isIn(['basico', 'intermedio', 'avanzado'])
    .withMessage('Level must be basico, intermedio, or avanzado'),
  body('category')
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('Category must be between 2 and 50 characters'),
  body('startDateTime')
    .isISO8601()
    .toDate()
    .withMessage('Valid start date and time is required'),
  handleValidationErrors
];

// Workshop update validation
const updateWorkshopValidation = [
  param('id')
    .isUUID()
    .withMessage('Valid workshop ID is required'),
  body('title')
    .optional()
    .isLength({ min: 3, max: 100 })
    .trim()
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .isLength({ min: 10, max: 1000 })
    .trim()
    .withMessage('Description must be between 10 and 1000 characters'),
  body('chef')
    .optional()
    .isLength({ min: 2, max: 100 })
    .trim()
    .withMessage('Chef name must be between 2 and 100 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('maxCapacity')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Max capacity must be between 1 and 100'),
  body('duration')
    .optional()
    .isInt({ min: 30, max: 480 })
    .withMessage('Duration must be between 30 and 480 minutes'),
  body('level')
    .optional()
    .isIn(['basico', 'intermedio', 'avanzado'])
    .withMessage('Level must be basico, intermedio, or avanzado'),
  body('category')
    .optional()
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('Category must be between 2 and 50 characters'),
  body('startDateTime')
    .optional()
    .isISO8601()
    .toDate()
    .withMessage('Valid start date and time is required'),
  handleValidationErrors
];

// Query validation for workshop listing
const listWorkshopsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('category')
    .optional()
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('Category must be between 2 and 50 characters'),
  query('level')
    .optional()
    .isIn(['basico', 'intermedio', 'avanzado'])
    .withMessage('Level must be basico, intermedio, or avanzado'),
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Min price must be a positive number'),
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max price must be a positive number'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Valid start date is required'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Valid end date is required'),
  query('chef')
    .optional()
    .isLength({ min: 2, max: 100 })
    .trim()
    .withMessage('Chef name must be between 2 and 100 characters'),
  query('search')
    .optional()
    .isLength({ min: 1, max: 100 })
    .trim()
    .withMessage('Search term must be between 1 and 100 characters'),
  handleValidationErrors
];

// Workshop ID validation
const workshopIdValidation = [
  param('id')
    .isUUID()
    .withMessage('Valid workshop ID is required'),
  handleValidationErrors
];

// Proxy configuration for workshops service
const workshopsServiceProxy = createProxyMiddleware({
  target: process.env.WORKSHOPS_SERVICE_URL || 'http://localhost:3002',
  changeOrigin: true,
  pathRewrite: {
    '^/api/v1/workshops': '/api/workshops'
  },
  onError: (err, req, res) => {
    console.error('Workshops service proxy error:', err.message);
    res.status(503).json({
      error: 'Workshops service unavailable',
      message: 'The workshops service is currently unavailable. Please try again later.',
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

// Public workshop routes
router.get('/', listWorkshopsValidation, workshopsServiceProxy);
router.get('/:id', workshopIdValidation, workshopsServiceProxy);
router.get('/categories', workshopsServiceProxy);
router.get('/featured', workshopsServiceProxy);

// Protected workshop routes (require authentication)
// Admin/Instructor routes for workshop management
router.post('/', createWorkshopValidation, workshopsServiceProxy);
router.put('/:id', updateWorkshopValidation, workshopsServiceProxy);
router.delete('/:id', workshopIdValidation, workshopsServiceProxy);

// Workshop availability and capacity
router.get('/:id/availability', workshopIdValidation, workshopsServiceProxy);
router.get('/:id/participants', workshopIdValidation, workshopsServiceProxy);

// Workshop analytics (admin only)
router.get('/analytics/overview', workshopsServiceProxy);
router.get('/:id/analytics', workshopIdValidation, workshopsServiceProxy);

module.exports = router;