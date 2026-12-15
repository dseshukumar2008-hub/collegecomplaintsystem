const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');

// Initialize the Express application instance
const app = express();

// Security headers
app.use(helmet());

// Restrict CORS to configured frontend origin
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
  })
);

// Built-in middleware to parse incoming JSON request bodies
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);

// Health check endpoint
app.get('/api/health', (request, response) => {
  response.json({
    success: true,
    message: 'ComplaintFlow backend is running'
  });
});

// Global error-handling middleware
app.use((error, request, response, next) => {
  console.error('Unhandled error:', error.message);
  const statusCode = error.status || 500;
  response.status(statusCode).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : (error.message || 'Internal server error')
  });
});

// Export the app instance using CommonJS
module.exports = app;
