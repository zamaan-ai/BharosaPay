import rateLimit from 'express-rate-limit';
import { isProduction } from '../config/env.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

function rateLimitHandler(message) {
  return (_req, res) => {
    res.status(429).json({ success: false, message });
  };
}

/** Broad limit applied to every `/api` request. Disabled/relaxed in development. */
export const apiLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: isProduction ? 300 : 100_000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitHandler('Too many requests. Please try again later.'),
});

/** Stricter limit for login and registration. */
export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: isProduction ? 20 : 10_000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitHandler('Too many authentication attempts. Please try again in 15 minutes.'),
});