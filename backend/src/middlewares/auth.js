import { isDatabaseConnected } from '../config/db.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getTokenFromRequest, verifyAuthToken } from '../utils/token.js';

/** Reject database-backed requests early with a clear 503 response. */
export function requireDatabase(_req, _res, next) {
  if (!isDatabaseConnected()) {
    return next(
      ApiError.serviceUnavailable(
        'Database is unavailable. Start MongoDB or check MONGODB_URI, then try again.',
      ),
    );
  }

  next();
}

/**
 * Authenticate a request using the httpOnly cookie or an Authorization
 * bearer token. On success, `req.user` contains the Mongoose user document.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = getTokenFromRequest(req);

  if (!token) {
    throw ApiError.unauthorized('Authentication required. Please log in.');
  }

  // Only requests that actually carry a session need the database.
  if (!isDatabaseConnected()) {
    throw ApiError.serviceUnavailable(
      'Database is unavailable. Start MongoDB or check MONGODB_URI, then try again.',
    );
  }

  let payload;

  try {
    payload = verifyAuthToken(token);
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Your session has expired. Please log in again.'
        : 'Invalid session. Please log in again.';

    throw ApiError.unauthorized(message);
  }

  const user = await User.findById(payload.sub);

  if (!user) {
    throw ApiError.unauthorized('The account linked to this session no longer exists.');
  }

  req.user = user;
  next();
});