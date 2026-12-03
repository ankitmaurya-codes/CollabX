const User = require('../models/User');
const Department = require('../models/Department');
const Item = require('../models/Item');
const ItemRequest = require('../models/ItemRequest');
const Vote = require('../models/Vote');
const BorrowRecord = require('../models/BorrowRecord');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const { syncOverdueRecords } = require('./borrowController');

/**
 * GET /api/dashboard
 * Role-aware live dashboard data directly aggregated from MongoDB.
 */
const getDashboardData = async (req, res, next) => {
  try {
    await syncOverdueRecords();
    const user = req.user;

    const [departments, unreadNotifications] = await Promise.all([
      Department.find({ isActive: true }).sort({ name: 1 }).lean(),
      Notification.countDocuments({ recipient: user._id, isRead: false }),
    ]);

    if (user.role === 'student') {
      const [
        availableItemsCount,
        totalProductsCount,
        myRequests,
        myBorrows,
        popularItems,
        topRequests,
        recentActivities,
      ] = await Promise.all([
        Item.countDocuments({ status: 'Available' }),
        Item.countDocuments(),
        ItemRequest.find({ requestedBy: user._id })
          .populate('department', 'name slug accentColor')
          .sort({ createdAt: -1 })
          .limit(6)
          .lean(),
        BorrowRecord.find({ user: user._id })
          .populate('item', 'name productId image')
          .populate('department', 'name slug accentColor')
          .sort({ createdAt: -1 })
          .limit(6)
          .lean(),
        Item.find({ status: { $in: ['Available', 'Low Stock'] } })
          .populate('department', 'name slug accentColor')
          .sort({ availableQuantity: -1 })
          .limit(6)
          .lean(),
        ItemRequest.find()
          .populate('department', 'name slug accentColor')
          .populate('requestedBy', 'name')
          .sort({ votesCount: -1 })
          .limit(5)
          .lean(),
        ActivityLog.find()
          .populate('actor', 'name role')
          .populate('department', 'name slug')
          .sort({ createdAt: -1 })
          .limit(8)
          .lean(),
      ]);

      const activeRequestsCount = await ItemRequest.countDocuments({
        requestedBy: user._id,
        status: { $in: ['Pending', 'Under Review', 'Approved'] },
      });
      const pendingRequestsCount = await ItemRequest.countDocuments({
        requestedBy: user._id,
        status: 'Pending',
      });
      const activeBorrowsCount = await BorrowRecord.countDocuments({
        user: user._id,
        status: { $in: ['Pending', 'Approved', 'Borrowed', 'Overdue'] },
      });

      return res.json({
        success: true,
        role: 'student',
        stats: {
          totalDepartments: departments.length,
          availableResources: availableItemsCount,
          totalProducts: totalProductsCount,
          myActiveRequests: activeRequestsCount,
          myPendingRequests: pendingRequestsCount,
          activeBorrows: activeBorrowsCount,
          unreadNotifications,
        },
        departments,
        myRequests,
        myBorrows,
        popularItems,
        topRequests,
        recentActivities,
      });
    }

    if (user.role === 'manager') {
      const deptId = user.department?._id || user.department;
      if (!deptId) {
        return res.json({
          success: true,
          role: 'manager',
          stats: { assignedDepartment: null },
        });
      }

      const [
        deptItems,
        pendingRequests,
        deptBorrows,
        recentActivities,
      ] = await Promise.all([
        Item.find({ department: deptId }).sort({ name: 1 }).lean(),
        ItemRequest.find({ department: deptId })
          .populate('requestedBy', 'name email campusId')
          .sort({ votesCount: -1, createdAt: -1 })
          .limit(8)
          .lean(),
        BorrowRecord.find({ department: deptId })
          .populate('item', 'name productId image')
          .populate('user', 'name email campusId')
          .sort({ createdAt: -1 })
          .limit(10)
          .lean(),
        ActivityLog.find({ department: deptId })
          .populate('actor', 'name role')
          .sort({ createdAt: -1 })
          .limit(10)
          .lean(),
      ]);

      const categoryMap = new Map();
      deptItems.forEach((item) => {
        const current = categoryMap.get(item.categoryName) || {
          category: item.categoryName,
          totalUnits: 0,
          availableUnits: 0,
          items: 0,
        };
        current.totalUnits += item.totalQuantity;
        current.availableUnits += item.availableQuantity;
        current.items += 1;
        categoryMap.set(item.categoryName, current);
      });

      const pendingRequestsCount = await ItemRequest.countDocuments({
        department: deptId,
        status: { $in: ['Pending', 'Under Review'] },
      });
      const pendingBorrowsCount = await BorrowRecord.countDocuments({
        department: deptId,
        status: 'Pending',
      });

      return res.json({
        success: true,
        role: 'manager',
        assignedDepartment: user.department,
        stats: {
          totalProducts: deptItems.length,
          totalUnits: deptItems.reduce((a, b) => a + b.totalQuantity, 0),
          availableStock: deptItems.reduce((a, b) => a + b.availableQuantity, 0),
          lowStockCount: deptItems.filter((i) => i.status === 'Low Stock').length,
          outOfStockCount: deptItems.filter((i) => i.status === 'Out of Stock').length,
          pendingRequests: pendingRequestsCount,
          pendingBorrows: pendingBorrowsCount,
          unreadNotifications,
        },
        categoryChart: Array.from(categoryMap.values()),
        lowStockItems: deptItems.filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock'),
        pendingRequests,
        deptBorrows,
        recentActivities,
      });
    }

    // Super Admin global dashboard
    const [
      studentCount,
      managerCount,
      totalProducts,
      availableProducts,
      totalVotes,
      pendingRequestsCount,
      activeBorrowCount,
      deptInventoryAgg,
      topRequests,
      recentActivities,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'manager' }),
      Item.countDocuments(),
      Item.countDocuments({ status: 'Available' }),
      Vote.countDocuments(),
      ItemRequest.countDocuments({ status: { $in: ['Pending', 'Under Review'] } }),
      BorrowRecord.countDocuments({ status: { $in: ['Approved', 'Borrowed', 'Overdue'] } }),
      Item.aggregate([
        {
          $group: {
            _id: '$department',
            totalProducts: { $sum: 1 },
            totalUnits: { $sum: '$totalQuantity' },
            availableUnits: { $sum: '$availableQuantity' },
            lowStock: { $sum: { $cond: [{ $eq: ['$status', 'Low Stock'] }, 1, 0] } },
            outOfStock: { $sum: { $cond: [{ $eq: ['$status', 'Out of Stock'] }, 1, 0] } },
          },
        },
      ]),
      ItemRequest.find()
        .populate('department', 'name slug accentColor')
        .populate('requestedBy', 'name')
        .sort({ votesCount: -1 })
        .limit(6)
        .lean(),
      ActivityLog.find()
        .populate('actor', 'name role')
        .populate('department', 'name slug')
        .sort({ createdAt: -1 })
        .limit(12)
        .lean(),
    ]);

    const aggMap = new Map(deptInventoryAgg.map((d) => [d._id.toString(), d]));
    const departmentBreakdown = departments.map((dept) => {
      const d = aggMap.get(dept._id.toString()) || {};
      return {
        _id: dept._id,
        name: dept.name,
        slug: dept.slug,
        accentColor: dept.accentColor,
        totalProducts: d.totalProducts || 0,
        totalUnits: d.totalUnits || 0,
        availableUnits: d.availableUnits || 0,
        lowStock: d.lowStock || 0,
        outOfStock: d.outOfStock || 0,
      };
    });

    res.json({
      success: true,
      role: 'admin',
      stats: {
        totalStudents: studentCount,
        totalManagers: managerCount,
        totalDepartments: departments.length,
        totalProducts,
        availableResources: availableProducts,
        pendingRequests: pendingRequestsCount,
        totalVotes,
        activeBorrowing: activeBorrowCount,
        unreadNotifications,
      },
      departmentBreakdown,
      topRequests,
      recentActivities,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardData };
