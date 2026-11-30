import mongoose from 'mongoose';
import env from './env.js';

const CONNECTION_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

let lastConnectionError = null;

// Fail fast instead of buffering queries for 10 seconds when MongoDB is down.
mongoose.set('bufferCommands', false);

/** Current database status, safe to expose on the public health endpoint. */
export function getDatabaseStatus() {
  const status = CONNECTION_STATES[mongoose.connection.readyState] ?? 'unknown';

  return {
    status,
    connected: status === 'connected',
    error: lastConnectionError,
  };
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

/**
 * Connect to MongoDB without crashing the process when the database is
 * unavailable. This lets participants run the frontend and health endpoint
 * before configuring MongoDB.
 */
export async function connectToDatabase() {
  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    lastConnectionError = null;
    console.log(
      `[db] MongoDB connected (${mongoose.connection.host}/${mongoose.connection.name})`,
    );
  } catch (error) {
    lastConnectionError = error.message;
    console.warn('[db] MongoDB is unavailable. The API is still running, but database features are disabled.');
    console.warn(`[db] Reason: ${error.message}`);
    console.warn('[db] Start MongoDB or fix MONGODB_URI, then restart the backend.');
  }
}

// Keep the reported status in sync if the connection drops later on.
mongoose.connection.on('error', (error) => {
  lastConnectionError = error.message;
});

mongoose.connection.on('connected', () => {
  lastConnectionError = null;
});

mongoose.connection.on('disconnected', () => {
  if (lastConnectionError === null) {
    lastConnectionError = 'MongoDB connection was lost.';
  }
  console.warn('[db] MongoDB disconnected.');
});

export default connectToDatabase;