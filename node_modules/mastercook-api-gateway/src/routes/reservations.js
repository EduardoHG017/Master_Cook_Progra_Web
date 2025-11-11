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

// Create reservation validation
const createReservationValidation = [
  body('workshopId')
    .isUUID()
    .withMessage('Valid workshop ID is required'),
  body('participants')
    .isInt({ min: 1, max: 10 })
    .withMessage('Participants must be between 1 and 10'),
  body('specialRequests')
    .optional()
    .isLength({ max: 500 })
    .trim()
    .withMessage('Special requests must not exceed 500 characters'),
  handleValidationErrors
];

// Update reservation validation
const updateReservationValidation = [
  param('id')
    .isUUID()
    .withMessage('Valid reservation ID is required'),
  body('participants')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Participants must be between 1 and 10'),
  body('specialRequests')
    .optional()
    .isLength({ max: 500 })
    .trim()
    .withMessage('Special requests must not exceed 500 characters'),
  body('status')
    .optional()
    .isIn(['pending', 'confirmed', 'cancelled', 'completed'])
    .withMessage('Status must be pending, confirmed, cancelled, or completed'),
  handleValidationErrors
];

// Query validation for reservation listing
const listReservationsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('status')
    .optional()
    .isIn(['pending', 'confirmed', 'cancelled', 'completed'])
    .withMessage('Status must be pending, confirmed, cancelled, or completed'),
  query('workshopId')
    .optional()
    .isUUID()
    .withMessage('Valid workshop ID is required'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Valid start date is required'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Valid end date is required'),
  handleValidationErrors
];

// Reservation ID validation
const reservationIdValidation = [
  param('id')
    .isUUID()
    .withMessage('Valid reservation ID is required'),
  handleValidationErrors
];

// Cancel reservation validation
const cancelReservationValidation = [
  param('id')
    .isUUID()
    .withMessage('Valid reservation ID is required'),
  body('reason')
    .optional()
    .isLength({ max: 500 })
    .trim()
    .withMessage('Cancellation reason must not exceed 500 characters'),
  handleValidationErrors
];

// Proxy configuration for reservations service
const reservationsServiceProxy = createProxyMiddleware({
  target: process.env.RESERVATIONS_SERVICE_URL || 'http://localhost:3003',
  changeOrigin: true,
  pathRewrite: {
    '^/api/v1/reservations': '/api/reservations'
  },
  onError: (err, req, res) => {
    console.error('Reservations service proxy error:', err.message);
    res.status(503).json({
      error: 'Reservations service unavailable',
      message: 'The reservations service is currently unavailable. Please try again later.',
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

// Reservation CRUD routes (all require authentication)
router.post('/', createReservationValidation, reservationsServiceProxy);
router.get('/', listReservationsValidation, reservationsServiceProxy);
router.get('/:id', reservationIdValidation, reservationsServiceProxy);
router.put('/:id', updateReservationValidation, reservationsServiceProxy);
router.delete('/:id', reservationIdValidation, reservationsServiceProxy);

// Specific reservation actions
router.post('/:id/cancel', cancelReservationValidation, reservationsServiceProxy);
router.post('/:id/confirm', reservationIdValidation, reservationsServiceProxy);
router.get('/:id/payment-status', reservationIdValidation, reservationsServiceProxy);

// User-specific reservations
router.get('/user/current', reservationsServiceProxy);
router.get('/user/history', listReservationsValidation, reservationsServiceProxy);

// Workshop-specific reservations (admin/instructor access)
router.get('/workshop/:workshopId', 
  param('workshopId').isUUID().withMessage('Valid workshop ID is required'),
  handleValidationErrors,
  reservationsServiceProxy
);

// Reservation analytics (admin only)
router.get('/analytics/overview', reservationsServiceProxy);
router.get('/analytics/revenue', 
  query('startDate').optional().isISO8601().withMessage('Valid start date is required'),
  query('endDate').optional().isISO8601().withMessage('Valid end date is required'),
  handleValidationErrors,
  reservationsServiceProxy
);

module.exports = router;