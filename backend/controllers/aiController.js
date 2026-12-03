const Department = require('../models/Department');
const Item = require('../models/Item');
const ItemRequest = require('../models/ItemRequest');
const BorrowRecord = require('../models/BorrowRecord');
const Vote = require('../models/Vote');
const { askCampusBot, generateAnalyticsInsights, isGeminiConfigured } = require('../services/geminiService');

/**
 * Build a concise factual campus database snapshot for CampusBot.
 */
const buildCampusContext = async () => {
  const [departments, items, topRequests, activeBorrows] = await Promise.all([
    Department.find({ isActive: true }).select('name slug location').lean(),
    Item.find()
      .populate('department', 'name')
      .select('name productId categoryName availableQuantity totalQuantity status isBorrowable department')
      .sort({ name: 1 })
      .lean(),
    ItemRequest.find()
      .populate('department', 'name')
      .sort({ votesCount: -1 })
      .limit(10)
      .lean(),
    BorrowRecord.countDocuments({ status: { $in: ['Borrowed', 'Approved', 'Overdue'] } }),
  ]);

  const deptLine = `Departments (${departments.length}): ${departments.map((d) => `${d.name} (${d.location})`).join('; ')}`;
  const itemLines = items.map(
    (i) =>
      `[${i.productId}] ${i.name} | Dept: ${i.department?.name || 'N/A'} | Category: ${i.categoryName} | Available: ${i.availableQuantity}/${i.totalQuantity} | Status: ${i.status} | Borrowable: ${i.isBorrowable ? 'Yes' : 'No'}`
  );
  const reqLines = topRequests.map(
    (r) => `Request "${r.title}" (${r.department?.name || 'General'}) — ${r.votesCount} votes, Status: ${r.status}`
  );

  return [
    deptLine,
    `Active Borrow Records: ${activeBorrows}`,
    'Products:',
    ...itemLines,
    'Top Community Requests:',
    ...reqLines,
  ].join('\n');
};

/**
 * POST /api/ai/chat
 */
const chatWithCampusBot = async (req, res, next) => {
  try {
    const { message, history = [] } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a message for CampusBot.',
      });
    }

    const contextSummary = await buildCampusContext();
    const result = await askCampusBot({
      message: message.trim(),
      history,
      contextSummary,
    });

    res.json({
      success: true,
      ...result,
      geminiEnabled: isGeminiConfigured(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/reports
 * Returns live database metrics, Recharts datasets, and Gemini natural-language insights (with DB fallback).
 */
const getAiReports = async (req, res, next) => {
  try {
    const [departments, items, requests, borrows, totalVotes] = await Promise.all([
      Department.find({ isActive: true }).sort({ name: 1 }).lean(),
      Item.find().populate('department', 'name slug accentColor').lean(),
      ItemRequest.find().populate('department', 'name slug').sort({ votesCount: -1 }).lean(),
      BorrowRecord.find().populate('department', 'name').populate('item', 'name').lean(),
      Vote.countDocuments(),
    ]);

    const totalUnits = items.reduce((s, i) => s + i.totalQuantity, 0);
    const availableUnits = items.reduce((s, i) => s + i.availableQuantity, 0);
    const inUseUnits = Math.max(0, totalUnits - availableUnits);
    const utilizationRate = totalUnits > 0 ? Math.round((inUseUnits / totalUnits) * 100) : 0;

    const departmentStats = departments.map((dept) => {
      const deptItems = items.filter((i) => i.department?._id?.toString() === dept._id.toString());
      const deptReqs = requests.filter((r) => r.department?._id?.toString() === dept._id.toString());
      const deptBorrows = borrows.filter((b) => b.department?._id?.toString() === dept._id.toString());
      const tQty = deptItems.reduce((s, i) => s + i.totalQuantity, 0);
      const aQty = deptItems.reduce((s, i) => s + i.availableQuantity, 0);

      return {
        name: dept.name,
        shortName: dept.code,
        accentColor: dept.accentColor,
        itemCount: deptItems.length,
        totalQuantity: tQty,
        availableQuantity: aQty,
        utilizedQuantity: Math.max(0, tQty - aQty),
        lowStockCount: deptItems.filter((i) => i.status === 'Low Stock').length,
        outOfStockCount: deptItems.filter((i) => i.status === 'Out of Stock').length,
        requestCount: deptReqs.length,
        totalVotes: deptReqs.reduce((s, r) => s + r.votesCount, 0),
        borrowCount: deptBorrows.length,
      };
    });

    const statusDistribution = [
      { name: 'Available', value: items.filter((i) => i.status === 'Available').length, color: '#10B981' },
      { name: 'Low Stock', value: items.filter((i) => i.status === 'Low Stock').length, color: '#F59E0B' },
      { name: 'Out of Stock', value: items.filter((i) => i.status === 'Out of Stock').length, color: '#EF4444' },
      { name: 'Maintenance', value: items.filter((i) => i.status === 'Maintenance').length, color: '#8B5CF6' },
    ];

    const borrowStatusSummary = [
      { status: 'Pending', count: borrows.filter((b) => b.status === 'Pending').length },
      { status: 'Approved', count: borrows.filter((b) => b.status === 'Approved').length },
      { status: 'Borrowed', count: borrows.filter((b) => b.status === 'Borrowed').length },
      { status: 'Returned', count: borrows.filter((b) => b.status === 'Returned').length },
      { status: 'Overdue', count: borrows.filter((b) => b.status === 'Overdue').length },
      { status: 'Rejected', count: borrows.filter((b) => b.status === 'Rejected').length },
    ];

    const lowStockItems = items
      .filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock')
      .map((i) => ({
        _id: i._id,
        name: i.name,
        productId: i.productId,
        departmentName: i.department?.name || 'N/A',
        availableQuantity: i.availableQuantity,
        totalQuantity: i.totalQuantity,
        status: i.status,
      }));

    const topRequests = requests.slice(0, 8).map((r) => ({
      _id: r._id,
      title: r.title,
      departmentName: r.department?.name || 'N/A',
      votesCount: r.votesCount,
      status: r.status,
      urgency: r.urgency,
    }));

    const metricsPayload = {
      totals: {
        departments: departments.length,
        products: items.length,
        totalUnits,
        availableUnits,
        utilizationRate,
        totalRequests: requests.length,
        totalVotes,
        totalBorrows: borrows.length,
      },
      departmentStats,
      lowStockItems,
      topRequests,
    };

    const { insights, source } = await generateAnalyticsInsights(metricsPayload);

    res.json({
      success: true,
      geminiEnabled: isGeminiConfigured(),
      insightSource: source,
      insights,
      metrics: {
        ...metricsPayload,
        statusDistribution,
        borrowStatusSummary,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  chatWithCampusBot,
  getAiReports,
};
