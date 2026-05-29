import Message from '../models/Message.js';
import User from '../models/User.js';
import { sendEmail } from '../utils/email.js';

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res) => {
    try {
        const { receiverId, content, receiverEmail } = req.body;
        const senderId = req.user.id;

        if (!receiverId || !content) {
            return res.status(400).json({ message: 'Receiver and content are required' });
        }

        // Verify receiver exists
        const receiver = await User.findById(receiverId);
        if (!receiver) {
            return res.status(404).json({ message: 'User not found' });
        }

        const message = await Message.create({
            senderId,
            receiverId,
            content
        });

        // Fetch sender info for the email
        const sender = await User.findById(senderId);

        // Send email notification to the receiver
        // Priority: explicitly provided receiverEmail > receiver.email from database
        const targetEmail = receiverEmail || receiver.email;
        console.log(`✉️ Attempting to send email to ${targetEmail} for message from ${sender.name}`);

        try {
            const info = await sendEmail({
                to: targetEmail,
                subject: `New Message from ${sender.name} - Innovestia`,
                html: `
                    <h3>You have a new message!</h3>
                    <p><strong>From:</strong> ${sender.name}</p>
                    <p><strong>Message:</strong></p>
                    <p>${content}</p>
                    <br>
                    <p>Log in to Innovestia to reply.</p>
                `
            });
            console.log(`✅ Email sent successfully to ${targetEmail}: ${info.response}`);
        } catch (emailErr) {
            console.error('❌ Failed to send message email notification:', emailErr.message);
            // We don't return error to user because the message was already saved
        }

        res.status(201).json(message);
    } catch (err) {
        console.error('Error in sendMessage:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get messages with a specific user
// @route   GET /api/messages/:userId
// @access  Private
export const getMessages = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUserId = req.user.id;

        const messages = await Message.find({
            $or: [
                { senderId: currentUserId, receiverId: userId },
                { senderId: userId, receiverId: currentUserId }
            ]
        }).sort({ createdAt: 1 });

        res.json(messages);
    } catch (err) {
        console.error('Error in getMessages:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};
