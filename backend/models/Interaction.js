import mongoose from 'mongoose';

const interactionSchema = new mongoose.Schema({
    startupId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Startup',
        required: true
    },
    investorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Investor',
        required: true
    },
    status: {
        type: String,
        enum: ['viewed', 'interested', 'shortlisted'],
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Ensure uniqueness per startup-investor pair if we want one status per pair (or remove if we want history)
// For simple "current status", a unique compound index is good.
interactionSchema.index({ startupId: 1, investorId: 1 }, { unique: true });

export default mongoose.model('Interaction', interactionSchema);
