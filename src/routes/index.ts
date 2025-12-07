import { Router } from 'express';
import authRoutes from './authRoutes';
import taskRoutes from './taskRoutes';
import projectRoutes from './projectRoutes';
import categoryRoutes from './categoryRoutes';
import noteRoutes from './noteRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/projects', projectRoutes);
router.use('/categories', categoryRoutes);
router.use('/notes', noteRoutes);

export default router;