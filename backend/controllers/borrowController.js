const BorrowRecord = require('../models/BorrowRecord');
const Item = require('../models/Item');
const { checkDepartmentPermission } = require('../middleware/auth');
const { logActivity, createNotification, notifyDepartmentStaff } = require('../utils/activityLogger');

/**
 * Helper to refresh overdue statuses for active borrowed records whose expectedReturnDate has passed.
 */
const syncOverdueRecords = async () => {
  const now = new Date();
  await BorrowRecord.updateMany(
    {
      status: 'Borrowed',
      expectedReturnDate: { $lt: now },
    },
    { $set: { status: 'Overdue' } }
  );
};

/**
 * GET /api/borrows
 * Students see their own records; Managers see their department's records (or own if requested); Admin sees all.
 */
const getBorrowRecords = async (req, res, next) => {
  try {
    await syncOverdueRecords();

    const { status = '', department = '', mine = '' } = req.query;
    const filter = {};

    if (req.user.role === 'student' || mine === 'true') {
      filter.user = req.user._id;
    } else if (req.user.role === 'manager') {
      const deptId = req.user.department?._id || req.user.department;
      if (!deptId) {
        return res.json({ success: true, records: [] });
      }
      filter.department = deptId;
    } else if (department) {
      filter.department = department;
    }

    if (status) filter.status = status;

    const records = await BorrowRecord.find(filter)
      .populate('item', 'name productId image categoryName availableQuantity totalQuantity status')
      .populate('department', 'name slug code accentColor')
      .populate('user', 'name email campusId role')
      .populate('approvedBy', 'name role')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/borrows
 * Submit a borrow request for an eligible reusable item.
 */
const createBorrowRequest = async (req, res, next) => {
  try {
    const { itemId, quantity = 1, expectedReturnDate, purpose } = req.body;

    if (!itemId || !expectedReturnDate || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Item, expected return date, and purpose are required.',
      });
    }

    const qty = Math.max(1, Number(quantity));
    const returnDate = new Date(expectedReturnDate);
    if (Number.isNaN(returnDate.getTime()) || returnDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Expected return date must be a valid future date.',
      });
    }

    const item = await Item.findById(itemId).populate('department', 'name slug');
    if (!item) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (!item.isBorrowable || item.isConsumable) {
      return res.status(400).json({
        success: false,
        message: `${item.name} is a consumable or non-borrowable resource and cannot be borrowed.`,
      });
    }

    if (item.status === 'Maintenance') {
      return res.status(400).json({
        success: false,
        message: `${item.name} is currently under maintenance.`,
      });
    }

    if (item.availableQuantity < qty) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Only ${item.availableQuantity} unit(s) available.`,
      });
    }

    const record = await BorrowRecord.create({
      item: item._id,
      department: item.department._id,
      user: req.user._id,
      quantity: qty,
      expectedReturnDate: returnDate,
      purpose: purpose.trim(),
      status: 'Pending',
    });

    await notifyDepartmentStaff({
      departmentId: item.department._id,
      title: `New Borrow Request: ${item.name}`,
      message: `${req.user.name} requested to borrow ${qty}x ${item.name}.`,
      type: 'borrow',
      link: '/borrowing',
      excludeUserId: req.user._id,
    });

    await logActivity({
      actor: req.user._id,
      action: 'BORROW_REQUESTED',
      entityType: 'BorrowRecord',
      entityId: record._id,
      department: item.department._id,
      details: `${req.user.name} requested ${qty}x ${item.name}`,
    });

    const populated = await BorrowRecord.findById(record._id)
      .populate('item', 'name productId image categoryName availableQuantity totalQuantity')
      .populate('department', 'name slug code accentColor')
      .populate('user', 'name email campusId')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Borrow request submitted for approval.',
      record: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/borrows/:id/status
 * Handles transitions:
 * - Pending -> Approved (reserves stock) or Rejected
 * - Pending/Approved -> Borrowed (deducts stock if not yet deducted, sets borrowDate)
 * - Borrowed/Overdue -> Returned (restores stock, sets actualReturnDate)
 */
const updateBorrowStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const allowed = ['Approved', 'Rejected', 'Borrowed', 'Returned'];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid borrow status. Allowed: ${allowed.join(', ')}`,
      });
    }

    const record = await BorrowRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Borrow record not found.' });
    }

    if (!checkDepartmentPermission(req.user, record.department)) {
      return res.status(403).json({
        success: false,
        message: 'You are only authorized to manage borrowing records for your assigned department.',
      });
    }

    const item = await Item.findById(record.item);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Associated item no longer exists.' });
    }

    const prevStatus = record.status;

    if ((status === 'Approved' || status === 'Borrowed') && prevStatus === 'Pending') {
      if (item.availableQuantity < record.quantity) {
        return res.status(400).json({
          success: false,
          message: `Cannot approve: only ${item.availableQuantity} unit(s) currently available.`,
        });
      }
      item.availableQuantity -= record.quantity;
      await item.save();
      if (status === 'Borrowed') {
        record.borrowDate = new Date();
      }
    } else if (status === 'Borrowed' && prevStatus === 'Approved') {
      // Stock already reserved upon approval
      record.borrowDate = new Date();
    } else if (status === 'Rejected' && prevStatus === 'Approved') {
      // Restore reserved stock
      item.availableQuantity = Math.min(item.totalQuantity, item.availableQuantity + record.quantity);
      await item.save();
    } else if (status === 'Returned' && ['Approved', 'Borrowed', 'Overdue'].includes(prevStatus)) {
      item.availableQuantity = Math.min(item.totalQuantity, item.availableQuantity + record.quantity);
      await item.save();
      record.actualReturnDate = new Date();
    } else if (status === prevStatus) {
      return res.status(400).json({
        success: false,
        message: `Record is already marked as ${status}.`,
      });
    } else if (prevStatus === 'Returned' || prevStatus === 'Rejected') {
      return res.status(400).json({
        success: false,
        message: `Cannot change status of a ${prevStatus.toLowerCase()} borrow record.`,
      });
    }

    record.status = status;
    record.approvedBy = req.user._id;
    if (notes !== undefined) record.notes = notes.trim();
    await record.save();

    await createNotification({
      recipient: record.user,
      title: `Borrow Request ${status}`,
      message: `Your borrow request for ${record.quantity}x ${item.name} is now ${status}.`,
      type: 'borrow',
      link: '/borrowing',
    });

    await logActivity({
      actor: req.user._id,
      action: `BORROW_${status.toUpperCase()}`,
      entityType: 'BorrowRecord',
      entityId: record._id,
      department: record.department,
      details: `${status} ${record.quantity}x ${item.name}`,
    });

    const populated = await BorrowRecord.findById(record._id)
      .populate('item', 'name productId image categoryName availableQuantity totalQuantity status')
      .populate('department', 'name slug code accentColor')
      .populate('user', 'name email campusId role')
      .populate('approvedBy', 'name role')
      .lean();

    res.json({
      success: true,
      message: `Borrow record updated to ${status}.`,
      record: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBorrowRecords,
  createBorrowRequest,
  updateBorrowStatus,
  syncOverdueRecords,
};
