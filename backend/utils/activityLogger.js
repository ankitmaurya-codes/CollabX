const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');
const User = require('../models/User');

const logActivity = async ({ actor, action, entityType, entityId = null, department = null, details = '' }) => {
  try {
    await ActivityLog.create({
      actor,
      action,
      entityType,
      entityId,
      department,
      details,
    });
  } catch (err) {
    console.error('Activity log warning:', err.message);
  }
};

const createNotification = async ({ recipient, title, message, type = 'system', link = '/notifications', metadata = {} }) => {
  try {
    if (!recipient) return null;
    return await Notification.create({
      recipient,
      title,
      message,
      type,
      link,
      metadata,
    });
  } catch (err) {
    console.error('Notification warning:', err.message);
    return null;
  }
};

const notifyDepartmentStaff = async ({ departmentId, title, message, type = 'system', link = '/notifications', excludeUserId = null }) => {
  try {
    const query = {
      isActive: true,
      $or: [
        { role: 'admin' },
        ...(departmentId ? [{ role: 'manager', department: departmentId }] : []),
      ],
    };
    const staff = await User.find(query).select('_id');
    const recipients = staff.filter((u) => !excludeUserId || u._id.toString() !== excludeUserId.toString());
    if (recipients.length === 0) return;

    await Notification.insertMany(
      recipients.map((u) => ({
        recipient: u._id,
        title,
        message,
        type,
        link,
      }))
    );
  } catch (err) {
    console.error('Staff notification warning:', err.message);
  }
};

module.exports = {
  logActivity,
  createNotification,
  notifyDepartmentStaff,
};
