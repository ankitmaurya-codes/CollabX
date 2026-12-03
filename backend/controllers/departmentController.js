const Department = require('../models/Department');
const Item = require('../models/Item');
const Category = require('../models/Category');
const User = require('../models/User');
const { logActivity } = require('../utils/activityLogger');

/**
 * GET /api/departments
 * Returns all active departments with aggregated live inventory counts.
 */
const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find({ isActive: true }).sort({ name: 1 }).lean();

    const stats = await Item.aggregate([
      {
        $group: {
          _id: '$department',
          totalProducts: { $sum: 1 },
          totalUnits: { $sum: '$totalQuantity' },
          availableUnits: { $sum: '$availableQuantity' },
          availableProducts: {
            $sum: { $cond: [{ $eq: ['$status', 'Available'] }, 1, 0] },
          },
          lowStockCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Low Stock'] }, 1, 0] },
          },
          outOfStockCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Out of Stock'] }, 1, 0] },
          },
          maintenanceCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Maintenance'] }, 1, 0] },
          },
        },
      },
    ]);

    const managers = await User.find({ role: 'manager', isActive: true })
      .select('name email department')
      .lean();

    const statsMap = new Map(stats.map((s) => [s._id.toString(), s]));
    const managerMap = new Map(
      managers
        .filter((m) => m.department)
        .map((m) => [m.department.toString(), { _id: m._id, name: m.name, email: m.email }])
    );

    const enriched = departments.map((dept) => {
      const s = statsMap.get(dept._id.toString()) || {};
      return {
        ...dept,
        manager: managerMap.get(dept._id.toString()) || null,
        stats: {
          totalProducts: s.totalProducts || 0,
          totalUnits: s.totalUnits || 0,
          availableUnits: s.availableUnits || 0,
          availableProducts: s.availableProducts || 0,
          lowStockCount: s.lowStockCount || 0,
          outOfStockCount: s.outOfStockCount || 0,
          maintenanceCount: s.maintenanceCount || 0,
        },
      };
    });

    res.json({
      success: true,
      count: enriched.length,
      departments: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/departments/:idOrSlug
 */
const getDepartmentById = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
    const department = await Department.findOne(
      isObjectId ? { _id: idOrSlug } : { slug: idOrSlug.toLowerCase() }
    ).lean();

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found.',
      });
    }

    const [items, categories, manager] = await Promise.all([
      Item.find({ department: department._id }).sort({ name: 1 }).lean(),
      Category.find({ department: department._id }).sort({ name: 1 }).lean(),
      User.findOne({ role: 'manager', department: department._id, isActive: true })
        .select('name email')
        .lean(),
    ]);

    const stats = {
      totalProducts: items.length,
      totalUnits: items.reduce((acc, i) => acc + i.totalQuantity, 0),
      availableUnits: items.reduce((acc, i) => acc + i.availableQuantity, 0),
      availableProducts: items.filter((i) => i.status === 'Available').length,
      lowStockCount: items.filter((i) => i.status === 'Low Stock').length,
      outOfStockCount: items.filter((i) => i.status === 'Out of Stock').length,
      maintenanceCount: items.filter((i) => i.status === 'Maintenance').length,
    };

    res.json({
      success: true,
      department: {
        ...department,
        manager: manager || null,
        stats,
      },
      categories,
      items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/departments (Super Admin)
 */
const createDepartment = async (req, res, next) => {
  try {
    const { name, code, description, accentColor, iconName, coverImage, location } = req.body;
    if (!name || !code || !description) {
      return res.status(400).json({
        success: false,
        message: 'Department name, code, and description are required.',
      });
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const department = await Department.create({
      name: name.trim(),
      slug,
      code: code.toUpperCase().trim(),
      description: description.trim(),
      accentColor: accentColor || '#3B82F6',
      iconName: iconName || 'Building2',
      coverImage: coverImage || '/assets/departments/computer-lab/cover.svg',
      location: location || 'Main Campus',
    });

    await logActivity({
      actor: req.user._id,
      action: 'DEPARTMENT_CREATED',
      entityType: 'Department',
      entityId: department._id,
      department: department._id,
      details: `Created department ${department.name}`,
    });

    res.status(201).json({
      success: true,
      message: 'Department created successfully.',
      department,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/departments/:id (Super Admin)
 */
const updateDepartment = async (req, res, next) => {
  try {
    const { name, description, accentColor, iconName, coverImage, location, isActive } = req.body;
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    if (name !== undefined) department.name = name.trim();
    if (description !== undefined) department.description = description.trim();
    if (accentColor !== undefined) department.accentColor = accentColor;
    if (iconName !== undefined) department.iconName = iconName;
    if (coverImage !== undefined) department.coverImage = coverImage;
    if (location !== undefined) department.location = location.trim();
    if (isActive !== undefined) department.isActive = Boolean(isActive);

    await department.save();

    await logActivity({
      actor: req.user._id,
      action: 'DEPARTMENT_UPDATED',
      entityType: 'Department',
      entityId: department._id,
      department: department._id,
      details: `Updated department ${department.name}`,
    });

    res.json({
      success: true,
      message: 'Department updated successfully.',
      department,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/departments/:id (Super Admin)
 */
const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    const itemCount = await Item.countDocuments({ department: department._id });
    if (itemCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete ${department.name} while it still has ${itemCount} inventory items.`,
      });
    }

    await department.deleteOne();
    res.json({
      success: true,
      message: 'Department deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
