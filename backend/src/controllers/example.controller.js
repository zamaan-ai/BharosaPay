import { getExamplePayload } from '../services/example.service.js';
import { sendSuccess } from '../utils/response.js';

export function getExample(_req, res) {
  return sendSuccess(res, 200, 'Example data fetched successfully.', getExamplePayload());
}

/** Requires a valid session; mounted behind `requireDatabase` and `requireAuth`. */
export function getProtectedExample(req, res) {
  return sendSuccess(res, 200, 'You accessed a protected route.', {
    message: `Hello ${req.user.name}, this response is only visible to authenticated users.`,
    user: req.user,
    serverTime: new Date().toISOString(),
  });
}