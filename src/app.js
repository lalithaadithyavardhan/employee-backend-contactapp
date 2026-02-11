const express        = require('express');
const helmet         = require('helmet');
const cors           = require('cors');
const morgan         = require('morgan');
const rateLimit      = require('express-rate-limit');
const mongoSanitize  = require('express-mongo-sanitize');

// Import Routes
const employeeRoutes = require('./routes/employeeRoutes');
const authRoutes     = require('./routes/authRoutes');

// Import Middleware & Utils
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { sendSuccess } = require('./utils/apiResponse');
const logger = require('./utils/logger');

const app = express();

// ─── Security Headers ─────────────────────────────────────────────────────────
app.use(helmet());

// ─── CORS (FIXED) ─────────────────────────────────────────────────────────────
// simplified for local development to prevent "Network Error"
app.use(
  cors({
    origin: 'http://localhost:3000', // ✅ Explicitly allow your React App
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true, // Allow cookies if needed
  })
);

// ─── Rate Limiting ────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs : parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  max      : parseInt(process.env.RATE_LIMIT_MAX,        10) || 100,
  standardHeaders: true,
  legacyHeaders  : false,
  message: { success: false, message: 'Too many requests — please try again later.' },
});

// Apply rate limiting to all API routes
app.use('/api/', limiter);

// ─── Request Logging ──────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(
    morgan('combined', {
      stream: { write: (msg) => logger.http(msg.trim()) },
    })
  );
}

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' })); // essential for reading login email/pass
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ─── NoSQL Injection Sanitization ─────────────────────────────────────────────
app.use(mongoSanitize());

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  sendSuccess(res, {
    message: 'API is healthy',
    data: {
      status   : 'ok',
      timestamp: new Date().toISOString(),
      env      : process.env.NODE_ENV,
    },
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
// 1. Employee Data (Listing, Creating, Deleting)
app.use('/api/v1/employees', employeeRoutes);

// 2. Authentication (Login)
app.use('/api/v1/auth', authRoutes); 

// ─── Error Handling ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;