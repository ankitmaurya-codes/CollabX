const Notification = require('../models/Notification');
const User = require('../models/User');
const { logActivity } = require('../utils/activityLogger');

/**
 * GET /api/notifications
 */
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });

    res.json({
      success: true,
      unreadCount,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/notifications/:id/read
 */
const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    res.json({ success: true, notification });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/notifications/read-all
 */
const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, isRead: false },
      { isRead: true }
    );
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/notifications/announce (Super Admin)
 */
const broadcastAnnouncement = async (req, res, next) => {
  try {
    const { title, message, targetRole = 'all' } = req.body;
    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Title and message are required.',
      });
    }

    const userFilter = { isActive: true };
    if (['student', 'manager', 'admin'].includes(targetRole)) {
      userFilter.role = targetRole;
    }

    const users = await User.find(userFilter).select('_id');
    if (users.length > 0) {
      await Notification.insertMany(
        users.map((u) => ({
          recipient: u._id,
          title: title.trim(),
          message: message.trim(),
          type: 'announcement',
          link: '/notifications',
        }))
      );
    }

    await logActivity({
      actor: req.user._id,
      action: 'ANNOUNCEMENT_SENT',
      entityType: 'Notification',
      details: `Broadcast "${title.trim()}" to ${users.length} users`,
    });

    res.status(201).json({
      success: true,
      message: `Announcement sent to ${users.length} active user(s).`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  broadcastAnnouncement,
};
