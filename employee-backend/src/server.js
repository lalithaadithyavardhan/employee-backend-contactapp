require('dotenv').config();

const app       = require('./app');
const connectDB = require('./config/database');
const logger    = require('./utils/logger');

const PORT = parseInt(process.env.PORT, 10) || 5000;

// ─── Unhandled rejection guard ────────────────────────────────────────────────
process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Rejection: ${reason}`);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});

// ─── Boot sequence ────────────────────────────────────────────────────────────
const start = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info(`🚀 Server running in [${process.env.NODE_ENV}] mode on port ${PORT}`);
    logger.info(`   Health check : http://localhost:${PORT}/health`);
    logger.info(`   Employees API: http://localhost:${PORT}/api/v1/employees`);
  });

  // ─── Graceful shutdown ────────────────────────────────────────────────────
  const shutdown = (signal) => {
    logger.warn(`${signal} received — shutting down gracefully…`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
};

start();
