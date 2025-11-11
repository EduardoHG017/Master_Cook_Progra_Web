const express = require('express');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'workshops-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// Basic workshops endpoints structure
app.get('/api/workshops', (req, res) => {
  res.json({
    message: 'Workshops listing endpoint',
    data: [],
    pagination: { currentPage: 1, totalPages: 0, totalItems: 0 }
  });
});

app.get('/api/workshops/:id', (req, res) => {
  res.json({
    message: 'Workshop detail endpoint',
    data: { id: req.params.id, title: 'Sample Workshop' }
  });
});

app.post('/api/workshops', (req, res) => {
  res.status(201).json({
    message: 'Workshop created successfully',
    data: { id: 'generated-id', ...req.body }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    code: 'ENDPOINT_NOT_FOUND'
  });
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`🚀 Workshops service running on port ${PORT}`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
});

module.exports = app;