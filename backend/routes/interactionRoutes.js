import express from 'express';
import { recordInteraction, getStartupInteractions } from '../controllers/interactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, recordInteraction);
router.get('/startup', protect, getStartupInteractions);

export default router;
