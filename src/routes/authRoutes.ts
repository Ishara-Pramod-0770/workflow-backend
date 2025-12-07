import { Router } from 'express';
import { googleSignIn, getCurrentUser, signOut } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public routes
router.post('/google', googleSignIn);

// Protected routes
router.get('/me', authenticate, getCurrentUser);
router.post('/logout', authenticate, signOut);

export default router;