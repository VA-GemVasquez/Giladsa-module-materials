const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const lessonRoutes = require('./routes/lessonRoutes');
const moduleRoutes = require('./routes/moduleRoutes');
const errorHandler = require('./middleware/errorHandler');
const { sendSuccess, sendError } = require('./utils/response');

const app = express();

// Trust Vercel / reverse proxy headers for rate limiting
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// Explicit CORS configuration
const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.NODE_ENV !== 'production' && !allowedOrigins.includes('http://localhost:5173')) {
  allowedOrigins.push('http://localhost:5173');
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no Origin header (e.g., curl, server-to-server, health checks)
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsErr = new Error('Not allowed by CORS');
      corsErr.statusCode = 403;
      return callback(corsErr);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Request body size limit
app.use(express.json({ limit: '50kb' }));

// Health check endpoint (does not query the database)
app.get('/api/health', (_req, res) => {
  return sendSuccess(res, 200, 'GILADSA API is healthy', {
    status: 'OK',
    environment: process.env.NODE_ENV || 'development',
  });
});

// API Routes
app.use('/api/lessons', lessonRoutes);
app.use('/api/modules', moduleRoutes);

// 404 fallback
app.use((_req, res) => {
  return sendError(res, 404, 'Endpoint not found');
});

// Global error handler
app.use(errorHandler);

module.exports = app;
