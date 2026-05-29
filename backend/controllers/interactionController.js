import Interaction from '../models/Interaction.js';
import Startup from '../models/Startup.js';
import Investor from '../models/Investor.js';

// @desc    Record an interaction (interest/shortlist)
// @route   POST /api/interactions
// @access  Private (Investor)
export const recordInteraction = async (req, res) => {
    try {
        const { startupId, status } = req.body;
        const userId = req.user.id;

        // Find investor profile associated with user
        const investor = await Investor.findOne({ userId });

        if (!investor) {
            return res.status(404).json({ message: 'Investor profile not found' });
        }

        // Upsert interaction
        const interaction = await Interaction.findOneAndUpdate(
            { startupId, investorId: investor._id },
            { status, updatedAt: Date.now() },
            { new: true, upsert: true } // Create if not exists
        );

        res.status(200).json(interaction);
    } catch (err) {
        console.error('Error in recordInteraction:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get interactions for logged-in startup
// @route   GET /api/interactions/startup
// @access  Private (Entrepreneur)
export const getStartupInteractions = async (req, res) => {
    try {
        const userId = req.user.id;

        // Find startup associated with user
        const startup = await Startup.findOne({ userId });
        if (!startup) {
            return res.status(404).json({ message: 'Startup profile not found' });
        }

        const interactions = await Interaction.find({ startupId: startup._id })
            .populate('investorId', 'name investmentCapacity riskLevel industryPreferences')
            .sort({ updatedAt: -1 });

        res.json(interactions);
    } catch (err) {
        console.error('Error in getStartupInteractions:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};
