const express = require('express');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  broadcastAnnouncement,
} = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);
router.post('/announce', authorize('admin'), broadcastAnnouncement);

module.exports = router;
