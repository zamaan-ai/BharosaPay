import jwt from 'jsonwebtoken';
import env, { isProduction } from '../config/env.js';
import {
  AUTH_COOKIE_MAX_AGE_MS,
  AUTH_COOKIE_NAME,
  AUTH_TOKEN_TTL,
} from '../config/constants.js';

/**
 * In production the frontend and API are often on different sites, so the
 * cookie must be SameSite=None (which requires HTTPS). Locally, Lax is enough.
 */
const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: AUTH_COOKIE_MAX_AGE_MS,
};

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: AUTH_TOKEN_TTL },
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, cookieOptions);
}

export function clearAuthCookie(res) {
  const { maxAge, ...clearOptions } = cookieOptions;
  res.clearCookie(AUTH_COOKIE_NAME, clearOptions);
}

/**
 * Accept the JWT from the httpOnly cookie (used by the bundled frontend) or
 * from an `Authorization: Bearer <token>` header (handy for API clients).
 */
export function getTokenFromRequest(req) {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (cookieToken) return cookieToken;

  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    return header.slice('Bearer '.length).trim();
  }

  return null;
}