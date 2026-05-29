import Notification from '../models/Notification.js';
import Startup from '../models/Startup.js';

// @desc Get notifications for logged-in user
// @route GET /api/notifications
export const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const notes = await Notification.find({ userId }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    console.error('getNotifications error:', err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc Mark notification as read
// @route PATCH /api/notifications/:id/read
export const markAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const note = await Notification.findById(id);
    if (!note) return res.status(404).json({ message: 'Notification not found' });
    if (String(note.userId) !== String(userId)) return res.status(403).json({ message: 'Unauthorized' });
    note.read = true;
    await note.save();
    res.json(note);
  } catch (err) {
    console.error('markAsRead error:', err);
    res.status(500).json({ message: 'Server Error' });
  }
};
