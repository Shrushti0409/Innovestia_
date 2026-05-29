// routes/investment.js
import express from 'express'
const router = express.Router();
import { InvestWant, GetInvest, updateInvestmentStatus, GetSentInvestments } from '../controllers/Investmentwant.js';

router.post('/', InvestWant);
router.get('/sent', GetSentInvestments);
router.get('/:startupId', GetInvest);
router.patch('/:id/status', updateInvestmentStatus);

export default router;