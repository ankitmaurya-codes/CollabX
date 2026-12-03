const ItemRequest = require('../models/ItemRequest');
const Vote = require('../models/Vote');
const Department = require('../models/Department');
const { checkDepartmentPermission } = require('../middleware/auth');
const { logActivity, createNotification, notifyDepartmentStaff } = require('../utils/activityLogger');

/**
 * GET /api/requests
 * Returns community product requests with whether current user has voted.
 */
const getRequests = async (req, res, next) => {
  try {
    const { department = '', status = '', sort = 'votes', mine = '' } = req.query;
    const filter = {};

    if (department) {
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(department);
      if (isObjectId) {
        filter.department = department;
      } else {
        const dept = await Department.findOne({ slug: department.toLowerCase() }).select('_id');
        if (dept) filter.department = dept._id;
      }
    }

    if (status) filter.status = status;
    if (mine === 'true' && req.user) filter.requestedBy = req.user._id;

    const sortQuery =
      sort === 'newest'
        ? { createdAt: -1 }
        : sort === 'oldest'
        ? { createdAt: 1 }
        : { votesCount: -1, createdAt: -1 };

    const requests = await ItemRequest.find(filter)
      .populate('department', 'name slug code accentColor iconName')
      .populate('requestedBy', 'name email role campusId')
      .populate('reviewedBy', 'name role')
      .sort(sortQuery)
      .lean();

    let votedSet = new Set();
    if (req.user && requests.length > 0) {
      const userVotes = await Vote.find({
        user: req.user._id,
        request: { $in: requests.map((r) => r._id) },
      }).select('request');
      votedSet = new Set(userVotes.map((v) => v.request.toString()));
    }

    const enriched = requests.map((r) => ({
      ...r,
      hasVoted: votedSet.has(r._id.toString()),
    }));

    res.json({
      success: true,
      count: enriched.length,
      requests: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/requests
 */
const createRequest = async (req, res, next) => {
  try {
    const { title, description, department, categoryName, estimatedQuantity, urgency } = req.body;

    if (!title || !description || !department) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and department are required.',
      });
    }

    const deptDoc = await Department.findById(department);
    if (!deptDoc) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    const requestDoc = await ItemRequest.create({
      title: title.trim(),
      description: description.trim(),
      department: deptDoc._id,
      categoryName: (categoryName && categoryName.trim()) || 'General',
      requestedBy: req.user._id,
      estimatedQuantity: Math.max(1, Number(estimatedQuantity) || 1),
      urgency: ['Low', 'Medium', 'High'].includes(urgency) ? urgency : 'Medium',
      votesCount: 1,
    });

    // Creator automatically casts the initial vote
    await Vote.create({
      request: requestDoc._id,
      user: req.user._id,
    });

    await notifyDepartmentStaff({
      departmentId: deptDoc._id,
      title: `New Product Request: ${requestDoc.title}`,
      message: `${req.user.name} requested "${requestDoc.title}" for ${deptDoc.name}.`,
      type: 'request',
      link: '/requests',
      excludeUserId: req.user._id,
    });

    await logActivity({
      actor: req.user._id,
      action: 'REQUEST_CREATED',
      entityType: 'ItemRequest',
      entityId: requestDoc._id,
      department: deptDoc._id,
      details: `Requested "${requestDoc.title}" in ${deptDoc.name}`,
    });

    const populated = await ItemRequest.findById(requestDoc._id)
      .populate('department', 'name slug code accentColor iconName')
      .populate('requestedBy', 'name email role campusId')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Product request submitted and initial vote recorded.',
      request: { ...populated, hasVoted: true },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/requests/:id/vote
 * Toggles or casts a vote while strictly preventing duplicate votes via Vote unique index.
 */
const toggleVote = async (req, res, next) => {
  try {
    const requestDoc = await ItemRequest.findById(req.params.id);
    if (!requestDoc) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    const existingVote = await Vote.findOne({
      request: requestDoc._id,
      user: req.user._id,
    });

    let hasVoted;
    if (existingVote) {
      await existingVote.deleteOne();
      hasVoted = false;
    } else {
      await Vote.create({
        request: requestDoc._id,
        user: req.user._id,
      });
      hasVoted = true;

      if (requestDoc.requestedBy.toString() !== req.user._id.toString()) {
        await createNotification({
          recipient: requestDoc.requestedBy,
          title: 'Your Request Got a Vote',
          message: `${req.user.name} upvoted "${requestDoc.title}".`,
          type: 'vote',
          link: '/requests',
        });
      }
    }

    const exactCount = await Vote.countDocuments({ request: requestDoc._id });
    requestDoc.votesCount = exactCount;
    await requestDoc.save();

    res.json({
      success: true,
      message: hasVoted ? 'Vote added.' : 'Vote removed.',
      votesCount: exactCount,
      hasVoted,
      requestId: requestDoc._id,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate vote prevented: you have already voted on this request.',
      });
    }
    next(error);
  }
};

/**
 * PATCH /api/requests/:id/status
 * Section Manager (assigned dept only) or Super Admin
 */
const updateRequestStatus = async (req, res, next) => {
  try {
    const { status, reviewNotes } = req.body;
    const validStatuses = ['Pending', 'Under Review', 'Approved', 'Rejected', 'Fulfilled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${validStatuses.join(', ')}`,
      });
    }

    const requestDoc = await ItemRequest.findById(req.params.id);
    if (!requestDoc) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    if (!checkDepartmentPermission(req.user, requestDoc.department)) {
      return res.status(403).json({
        success: false,
        message: 'You are only authorized to review requests for your assigned department.',
      });
    }

    requestDoc.status = status;
    if (reviewNotes !== undefined) requestDoc.reviewNotes = reviewNotes.trim();
    requestDoc.reviewedBy = req.user._id;
    requestDoc.reviewedAt = new Date();
    await requestDoc.save();

    await createNotification({
      recipient: requestDoc.requestedBy,
      title: `Request ${status}: ${requestDoc.title}`,
      message: `Your product request "${requestDoc.title}" was marked ${status}${reviewNotes ? `: ${reviewNotes}` : '.'}`,
      type: 'request',
      link: '/requests',
    });

    await logActivity({
      actor: req.user._id,
      action: 'REQUEST_REVIEWED',
      entityType: 'ItemRequest',
      entityId: requestDoc._id,
      department: requestDoc.department,
      details: `Marked "${requestDoc.title}" as ${status}`,
    });

    const populated = await ItemRequest.findById(requestDoc._id)
      .populate('department', 'name slug code accentColor iconName')
      .populate('requestedBy', 'name email role campusId')
      .populate('reviewedBy', 'name role')
      .lean();

    res.json({
      success: true,
      message: `Request marked as ${status}.`,
      request: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRequests,
  createRequest,
  toggleVote,
  updateRequestStatus,
};
