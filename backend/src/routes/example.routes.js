import { Router } from 'express';
import {
  getExample,
  getProtectedExample,
} from '../controllers/example.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

// Public example endpoint.
router.get('/', getExample);

// Protected example endpoint, available after logging in.
router.get('/protected', requireAuth, getProtectedExample);

export default router;