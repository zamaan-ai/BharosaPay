import {
  authenticateUser,
  registerUser,
} from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  clearAuthCookie,
  setAuthCookie,
  signAuthToken,
} from '../utils/token.js';

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);

  setAuthCookie(res, signAuthToken(user));

  return sendSuccess(res, 201, 'Account created successfully.', { user });
});

export const login = asyncHandler(async (req, res) => {
  const user = await authenticateUser(req.body);

  setAuthCookie(res, signAuthToken(user));

  return sendSuccess(res, 200, 'Logged in successfully.', { user });
});

export const logout = (_req, res) => {
  clearAuthCookie(res);

  return sendSuccess(res, 200, 'Logged out successfully.');
};

export const getCurrentUser = (req, res) => {
  return sendSuccess(res, 200, 'Current user fetched successfully.', {
    user: req.user,
  });
};