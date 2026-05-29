import Investor from '../models/Investor.js';
import mongoose from 'mongoose';

// @desc    Create/update investor profile
// @route   POST /api/investors
export const createInvestor = async (req, res) => {
  try {
    const { investmentCapacity, riskLevel, industryPreferences, userId,name } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const investor = await Investor.create({
      userId,
      investmentCapacity,
      riskLevel,
      industryPreferences,
      name
    });

    res.status(201).json(investor);
  } catch (err) {
    console.error('Server Error:', err);
    res.status(500).json({ message: 'Server Error' });
  }
};


// @desc    Get all investors
// @route   GET /api/investors
export const getInvestors = async (req, res) => {
  try {
    const investors = await Investor.find();
    res.json(investors);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get investor by user ID
// @route   GET /api/investors/:userId
export const getInvestorByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const investor = await Investor.findOne({ userId });
    
    if (!investor) {
      return res.status(404).json({ message: 'Investor profile not found' });
    }
    
    res.json(investor);
  } catch (err) {
    console.error('Get investor error:', err);
    res.status(500).json({ message: 'Server Error' });
  }
};