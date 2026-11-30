import mongoose from 'mongoose';
import app from './app.js';
import { APP_NAME } from './config/constants.js';
import { connectToDatabase } from './config/db.js';
import env from './config/env.js';

const server = app.listen(env.PORT, () => {
  console.log(`[api] ${APP_NAME} listening on http://localhost:${env.PORT}/api`);
  console.log(`[api] Health check: http://localhost:${env.PORT}/api/health`);
  console.log(`[api] Environment: ${env.NODE_ENV}`);
});

server.on('error', (error) => {
  console.error(`[api] Failed to start server: ${error.message}`);
  process.exit(1);
});

// Connect in the background so the API and health endpoint are available
// immediately, even before MongoDB is ready.
connectToDatabase();

let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n[api] ${signal} received. Shutting down gracefully...`);

  const forceExit = setTimeout(() => {
    console.error('[api] Shutdown timed out; forcing exit.');
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close(async () => {
    try {
      await mongoose.connection.close();
    } finally {
      clearTimeout(forceExit);
      console.log('[api] Server closed.');
      process.exit(0);
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('[api] Unhandled promise rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[api] Uncaught exception:', error);
  shutdown('uncaughtException');
});