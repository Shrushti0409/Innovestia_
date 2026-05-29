import express from 'express';
import { evaluatePitch, submitPitch, getPitchStatus, updatePitchStatus } from '../controllers/pitchController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/', protect, evaluatePitch); // Kept existing one but added protect just in case, though it relies on req.user so checking if it was protected before. The original file didn't show middleware usage, but controller used req.user.id. It probably needs protect.
router.post('/submit', protect, upload.single('deck'), submitPitch);
router.get('/status', protect, getPitchStatus);
router.patch('/:id/status', protect, updatePitchStatus);

export default router;