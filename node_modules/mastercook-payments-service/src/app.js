const express = require('express');
require('dotenv').config();

const app = express();
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'payments-service',
    timestamp: new Date().toISOString()
  });
});

// Payment simulation endpoint
app.post('/api/payments/process', (req, res) => {
  // Simulate payment processing
  const success = Math.random() > 0.1; // 90% success rate
  
  if (success) {
    res.status(200).json({
      message: 'Payment processed successfully',
      data: {
        id: 'payment-' + Date.now(),
        status: 'completed',
        amount: req.body.amount,
        transactionId: 'txn-' + Date.now()
      }
    });
  } else {
    res.status(400).json({
      error: 'Payment failed',
      message: 'Transaction was declined',
      code: 'PAYMENT_FAILED'
    });
  }
});

app.get('/api/payments', (req, res) => {
  res.json({
    message: 'Payments history endpoint',
    data: []
  });
});

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`🚀 Payments service running on port ${PORT}`);
});

module.exports = app;