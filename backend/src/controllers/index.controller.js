import { APP_NAME, APP_VERSION } from '../config/constants.js';
import env from '../config/env.js';
import { sendSuccess } from '../utils/response.js';

export function getApiInfo(_req, res) {
  return sendSuccess(res, 200, `Welcome to the ${APP_NAME}.`, {
    name: APP_NAME,
    version: APP_VERSION,
    environment: env.NODE_ENV,
    endpoints: {
      health: 'GET /api/health',
      example: 'GET /api/v1/example',
      protectedExample: 'GET /api/v1/example/protected',
      register: 'POST /api/v1/auth/register',
      login: 'POST /api/v1/auth/login',
      logout: 'POST /api/v1/auth/logout',
      currentUser: 'GET /api/v1/auth/me',
    },
    documentation: 'See docs/API.md in the repository for full request and response examples.',
  });
}

export default getApiInfo;