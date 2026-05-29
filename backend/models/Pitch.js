import mongoose from 'mongoose';

const pitchSchema = new mongoose.Schema({
    startupId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Startup',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    summary: {
        type: String,
        required: true
    },
    descriptor: {
        type: String
    },
    deckUrl: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Draft', 'Submitted', 'Viewed', 'Interested'],
        default: 'Draft'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('Pitch', pitchSchema);
