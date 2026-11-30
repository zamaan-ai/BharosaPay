import { Router } from 'express';
import {
  getCurrentUser,
  login,
  logout,
  register,
} from '../controllers/auth.controller.js';
import { requireAuth, requireDatabase } from '../middlewares/auth.js';
import { authLimiter } from '../middlewares/rateLimit.js';
import { validate } from '../middlewares/validate.js';
import {
  loginSchema,
  registerSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  requireDatabase,
  register,
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  requireDatabase,
  login,
);

// Logout is idempotent and works even if the token or database is gone.
router.post('/logout', logout);

router.get('/me', requireAuth, getCurrentUser);

export default router;