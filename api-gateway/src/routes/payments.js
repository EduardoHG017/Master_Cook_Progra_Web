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

// Process payment validation
const processPaymentValidation = [
  body('reservationId')
    .isUUID()
    .withMessage('Valid reservation ID is required'),
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('paymentMethod')
    .isIn(['credit_card', 'debit_card', 'paypal', 'bank_transfer'])
    .withMessage('Payment method must be credit_card, debit_card, paypal, or bank_transfer'),
  body('paymentDetails')
    .isObject()
    .withMessage('Payment details are required'),
  body('paymentDetails.cardNumber')
    .optional()
    .isLength({ min: 13, max: 19 })
    .withMessage('Card number must be between 13 and 19 digits'),
  body('paymentDetails.expiryMonth')
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage('Expiry month must be between 1 and 12'),
  body('paymentDetails.expiryYear')
    .optional()
    .isInt({ min: new Date().getFullYear() })
    .withMessage('Expiry year must be current year or later'),
  body('paymentDetails.cvv')
    .optional()
    .isLength({ min: 3, max: 4 })
    .withMessage('CVV must be 3 or 4 digits'),
  body('paymentDetails.holderName')
    .optional()
    .isLength({ min: 2, max: 100 })
    .trim()
    .withMessage('Holder name must be between 2 and 100 characters'),
  handleValidationErrors
];

// Refund payment validation
const refundPaymentValidation = [
  param('id')
    .isUUID()
    .withMessage('Valid payment ID is required'),
  body('reason')
    .isLength({ min: 5, max: 500 })
    .trim()
    .withMessage('Refund reason must be between 5 and 500 characters'),
  body('refundAmount')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Refund amount must be greater than 0'),
  handleValidationErrors
];

// Query validation for payment listing
const listPaymentsValidation = [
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
    .isIn(['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'])
    .withMessage('Status must be pending, processing, completed, failed, refunded, or cancelled'),
  query('paymentMethod')
    .optional()
    .isIn(['credit_card', 'debit_card', 'paypal', 'bank_transfer'])
    .withMessage('Payment method must be credit_card, debit_card, paypal, or bank_transfer'),
  query('reservationId')
    .optional()
    .isUUID()
    .withMessage('Valid reservation ID is required'),
  query('minAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Min amount must be a positive number'),
  query('maxAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max amount must be a positive number'),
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

// Payment ID validation
const paymentIdValidation = [
  param('id')
    .isUUID()
    .withMessage('Valid payment ID is required'),
  handleValidationErrors
];

// Webhook validation
const webhookValidation = [
  body('eventType')
    .isIn(['payment.completed', 'payment.failed', 'payment.refunded'])
    .withMessage('Event type must be payment.completed, payment.failed, or payment.refunded'),
  body('paymentId')
    .isUUID()
    .withMessage('Valid payment ID is required'),
  body('signature')
    .notEmpty()
    .withMessage('Webhook signature is required'),
  handleValidationErrors
];

// Proxy configuration for payments service
const paymentsServiceProxy = createProxyMiddleware({
  target: process.env.PAYMENTS_SERVICE_URL || 'http://localhost:3004',
  changeOrigin: true,
  pathRewrite: {
    '^/api/v1/payments': '/api/payments'
  },
  onError: (err, req, res) => {
    console.error('Payments service proxy error:', err.message);
    res.status(503).json({
      error: 'Payments service unavailable',
      message: 'The payments service is currently unavailable. Please try again later.',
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

// Payment processing routes
router.post('/process', processPaymentValidation, paymentsServiceProxy);
router.post('/:id/refund', refundPaymentValidation, paymentsServiceProxy);

// Payment information routes
router.get('/', listPaymentsValidation, paymentsServiceProxy);
router.get('/:id', paymentIdValidation, paymentsServiceProxy);
router.get('/:id/receipt', paymentIdValidation, paymentsServiceProxy);

// User payment history
router.get('/user/history', listPaymentsValidation, paymentsServiceProxy);
router.get('/user/summary', paymentsServiceProxy);

// Reservation-specific payments
router.get('/reservation/:reservationId', 
  param('reservationId').isUUID().withMessage('Valid reservation ID is required'),
  handleValidationErrors,
  paymentsServiceProxy
);

// Payment methods management
router.get('/methods/available', paymentsServiceProxy);
router.post('/methods/validate', 
  body('paymentMethod').notEmpty().withMessage('Payment method is required'),
  body('paymentDetails').isObject().withMessage('Payment details are required'),
  handleValidationErrors,
  paymentsServiceProxy
);

// Webhooks (public endpoints for payment providers)
router.post('/webhooks/stripe', webhookValidation, paymentsServiceProxy);
router.post('/webhooks/paypal', webhookValidation, paymentsServiceProxy);

// Payment analytics (admin only)
router.get('/analytics/overview', paymentsServiceProxy);
router.get('/analytics/revenue', 
  query('startDate').optional().isISO8601().withMessage('Valid start date is required'),
  query('endDate').optional().isISO8601().withMessage('Valid end date is required'),
  query('groupBy').optional().isIn(['day', 'week', 'month']).withMessage('Group by must be day, week, or month'),
  handleValidationErrors,
  paymentsServiceProxy
);
router.get('/analytics/methods', paymentsServiceProxy);

// Payment status checks
router.get('/:id/status', paymentIdValidation, paymentsServiceProxy);
router.post('/:id/retry', paymentIdValidation, paymentsServiceProxy);

module.exports = router;