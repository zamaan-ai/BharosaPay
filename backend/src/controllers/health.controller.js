import { getDatabaseStatus } from '../config/db.js';
import env from '../config/env.js';
import { APP_NAME, APP_VERSION } from '../config/constants.js';
import { sendSuccess } from '../utils/response.js';

/**
 * Public liveness endpoint. Always returns 200 while the process is running,
 * even when MongoDB is unavailable, so deployments can probe the server.
 */
export function getHealth(_req, res) {
  const database = getDatabaseStatus();

  return sendSuccess(res, 200, 'Server is healthy.', {
    status: 'ok',
    service: APP_NAME,
    version: APP_VERSION,
    environment: env.NODE_ENV,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      status: database.status,
      connected: database.connected,
    },
  });
}

export default getHealth;