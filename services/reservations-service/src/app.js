const express = require('express');
require('dotenv').config();

const app = express();
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'reservations-service',
    timestamp: new Date().toISOString()
  });
});

// Basic reservations endpoints
app.get('/api/reservations', (req, res) => {
  res.json({
    message: 'Reservations listing endpoint',
    data: []
  });
});

app.post('/api/reservations', (req, res) => {
  res.status(201).json({
    message: 'Reservation created successfully',
    data: { id: 'generated-id', ...req.body }
  });
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`🚀 Reservations service running on port ${PORT}`);
});

module.exports = app;