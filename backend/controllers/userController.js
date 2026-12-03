const User = require('../models/User');
const Department = require('../models/Department');
const { logActivity, createNotification } = require('../utils/activityLogger');

/**
 * GET /api/users (Super Admin)
 */
const getUsers = async (req, res, next) => {
  try {
    const { role = '', search = '' } = req.query;
    const filter = {};
    if (role && ['student', 'manager', 'admin'].includes(role)) {
      filter.role = role;
    }
    if (search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { campusId: rx }];
    }

    const users = await User.find(filter)
      .populate('department', 'name slug code accentColor')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/users/:id (Super Admin)
 * Update role, assigned department (for managers), or active status.
 */
const updateUser = async (req, res, next) => {
  try {
    const { role, department, isActive, name } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user._id.toString() === req.user._id.toString() && isActive === false) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own Super Admin account.',
      });
    }

    if (name !== undefined && name.trim()) {
      user.name = name.trim();
    }

    if (role !== undefined) {
      if (!['student', 'manager', 'admin'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid role.' });
      }
      user.role = role;
      if (role !== 'manager') {
        user.department = null;
      }
    }

    if (department !== undefined) {
      if (department) {
        const deptExists = await Department.exists({ _id: department });
        if (!deptExists) {
          return res.status(404).json({ success: false, message: 'Department not found.' });
        }
        user.department = department;
      } else {
        user.department = null;
      }
    }

    if (user.role === 'manager' && !user.department) {
      return res.status(400).json({
        success: false,
        message: 'A Section Manager must be assigned to a department.',
      });
    }

    if (isActive !== undefined) {
      user.isActive = Boolean(isActive);
    }

    await user.save();
    await user.populate('department', 'name slug code accentColor');

    await createNotification({
      recipient: user._id,
      title: 'Account Permissions Updated',
      message: `Your CollabX account role is set to ${user.role}${user.department ? ` (${user.department.name})` : ''}.`,
      type: 'system',
      link: '/dashboard',
    });

    await logActivity({
      actor: req.user._id,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: user._id,
      department: user.department?._id || null,
      details: `Updated ${user.email}: role=${user.role}, active=${user.isActive}`,
    });

    res.json({
      success: true,
      message: 'User updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  updateUser,
};
