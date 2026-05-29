import express from 'express';
import { createInvestor, getInvestors, getInvestorByUserId } from '../controllers/investorController.js';
const router = express.Router();

router.post('/', createInvestor);
router.get('/', getInvestors);
router.get('/:userId', getInvestorByUserId);

export default router;