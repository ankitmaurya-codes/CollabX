const Item = require('../models/Item');
const Department = require('../models/Department');
const Category = require('../models/Category');
const { checkDepartmentPermission } = require('../middleware/auth');
const { logActivity, notifyDepartmentStaff } = require('../utils/activityLogger');

/**
 * GET /api/items
 * Supports search, department filter (id or slug), category filter, status filter, borrowable filter, sorting, and pagination.
 */
const getItems = async (req, res, next) => {
  try {
    const {
      search = '',
      department = '',
      category = '',
      status = '',
      borrowable = '',
      sort = 'name',
      page = 1,
      limit = 100,
    } = req.query;

    const filter = {};

    if (department) {
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(department);
      if (isObjectId) {
        filter.department = department;
      } else {
        const deptDoc = await Department.findOne({ slug: department.toLowerCase() }).select('_id');
        if (deptDoc) {
          filter.department = deptDoc._id;
        } else {
          return res.json({
            success: true,
            items: [],
            pagination: { total: 0, page: 1, pages: 1, limit: Number(limit) },
          });
        }
      }
    }

    if (category) {
      filter.categoryName = { $regex: new RegExp(`^${category.trim()}$`, 'i') };
    }

    if (status && ['Available', 'Low Stock', 'Out of Stock', 'Maintenance'].includes(status)) {
      filter.status = status;
    }

    if (borrowable === 'true') filter.isBorrowable = true;
    if (borrowable === 'false') filter.isBorrowable = false;

    if (search.trim()) {
      const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: rx },
        { productId: rx },
        { description: rx },
        { categoryName: rx },
      ];
    }

    const sortMap = {
      name: { name: 1 },
      '-name': { name: -1 },
      newest: { createdAt: -1 },
      quantity: { availableQuantity: -1 },
      low_stock: { availableQuantity: 1 },
      price: { unitPrice: -1 },
    };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 100));
    const skip = (pageNum - 1) * limitNum;

    const [items, total, distinctCategories] = await Promise.all([
      Item.find(filter)
        .populate('department', 'name slug code accentColor iconName')
        .sort(sortMap[sort] || { name: 1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Item.countDocuments(filter),
      Item.distinct('categoryName', filter.department ? { department: filter.department } : {}),
    ]);

    res.json({
      success: true,
      count: items.length,
      items,
      categories: distinctCategories.sort(),
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/items/:id
 * Supports MongoDB ObjectId or productId (e.g. GYM-001)
 */
const getItemById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const item = await Item.findOne(
      isObjectId ? { _id: id } : { productId: id.toUpperCase() }
    ).populate('department', 'name slug code accentColor iconName location coverImage');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    res.json({
      success: true,
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/items (Manager for own dept, or Super Admin)
 */
const createItem = async (req, res, next) => {
  try {
    const {
      name,
      productId,
      description,
      department,
      categoryName,
      image,
      totalQuantity,
      availableQuantity,
      unitPrice,
      status,
      isBorrowable,
      isConsumable,
      location,
    } = req.body;

    if (!name || !description || !department || !categoryName) {
      return res.status(400).json({
        success: false,
        message: 'Product name, description, department, and category are required.',
      });
    }

    const deptDoc = await Department.findById(department);
    if (!deptDoc) {
      return res.status(404).json({
        success: false,
        message: 'Selected department does not exist.',
      });
    }

    if (!checkDepartmentPermission(req.user, deptDoc._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are only authorized to add products to your assigned department.',
      });
    }

    const totalQty = Number(totalQuantity);
    const availQty = availableQuantity !== undefined ? Number(availableQuantity) : totalQty;

    if (Number.isNaN(totalQty) || totalQty < 0 || Number.isNaN(availQty) || availQty < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantities must be valid non-negative numbers.',
      });
    }

    if (availQty > totalQty) {
      return res.status(400).json({
        success: false,
        message: 'Available quantity cannot exceed total quantity.',
      });
    }

    // Generate unique productId if omitted
    let finalProductId = (productId || '').toUpperCase().trim();
    if (!finalProductId) {
      const existingCount = await Item.countDocuments({ department: deptDoc._id });
      finalProductId = `${deptDoc.code}-${String(existingCount + 1).padStart(3, '0')}`;
      while (await Item.exists({ productId: finalProductId })) {
        finalProductId = `${deptDoc.code}-${Math.floor(100 + Math.random() * 900)}`;
      }
    }

    const catSlug = categoryName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    let categoryDoc = await Category.findOne({ slug: catSlug, department: deptDoc._id });
    if (!categoryDoc) {
      categoryDoc = await Category.create({
        name: categoryName.trim(),
        slug: catSlug,
        department: deptDoc._id,
      });
    }

    const defaultDeptCover = deptDoc.coverImage || `/assets/departments/${deptDoc.slug}/cover.svg`;

    const item = await Item.create({
      name: name.trim(),
      productId: finalProductId,
      slug: name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      description: description.trim(),
      department: deptDoc._id,
      category: categoryDoc._id,
      categoryName: categoryName.trim(),
      image: (image && image.trim()) || defaultDeptCover,
      totalQuantity: totalQty,
      availableQuantity: availQty,
      unitPrice: Number(unitPrice) || 0,
      status: status === 'Maintenance' ? 'Maintenance' : undefined,
      isBorrowable: isBorrowable !== undefined ? Boolean(isBorrowable) : !Boolean(isConsumable),
      isConsumable: Boolean(isConsumable),
      location: (location && location.trim()) || deptDoc.location,
      createdBy: req.user._id,
    });

    const populated = await item.populate('department', 'name slug code accentColor iconName');

    await logActivity({
      actor: req.user._id,
      action: 'ITEM_CREATED',
      entityType: 'Item',
      entityId: item._id,
      department: deptDoc._id,
      details: `Added product ${item.name} (${item.productId}) to ${deptDoc.name}`,
    });

    res.status(201).json({
      success: true,
      message: 'Product added successfully.',
      item: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/items/:id
 */
const updateItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (!checkDepartmentPermission(req.user, item.department)) {
      return res.status(403).json({
        success: false,
        message: 'You are only authorized to edit products in your assigned department.',
      });
    }

    const {
      name,
      description,
      categoryName,
      image,
      totalQuantity,
      availableQuantity,
      unitPrice,
      status,
      isBorrowable,
      isConsumable,
      location,
    } = req.body;

    if (name !== undefined) item.name = name.trim();
    if (description !== undefined) item.description = description.trim();
    if (categoryName !== undefined) item.categoryName = categoryName.trim();
    if (image !== undefined && image.trim()) item.image = image.trim();
    if (totalQuantity !== undefined) item.totalQuantity = Math.max(0, Number(totalQuantity));
    if (availableQuantity !== undefined) item.availableQuantity = Math.max(0, Number(availableQuantity));
    if (unitPrice !== undefined) item.unitPrice = Math.max(0, Number(unitPrice));
    if (status !== undefined) item.status = status;
    if (isBorrowable !== undefined) item.isBorrowable = Boolean(isBorrowable);
    if (isConsumable !== undefined) item.isConsumable = Boolean(isConsumable);
    if (location !== undefined) item.location = location.trim();

    if (item.availableQuantity > item.totalQuantity) {
      return res.status(400).json({
        success: false,
        message: 'Available quantity cannot exceed total quantity.',
      });
    }

    await item.save();
    await item.populate('department', 'name slug code accentColor iconName');

    if (item.status === 'Low Stock' || item.status === 'Out of Stock') {
      await notifyDepartmentStaff({
        departmentId: item.department._id,
        title: `${item.status}: ${item.name}`,
        message: `${item.name} (${item.productId}) has ${item.availableQuantity} of ${item.totalQuantity} units remaining.`,
        type: 'stock',
        link: `/products/${item._id}`,
        excludeUserId: req.user._id,
      });
    }

    await logActivity({
      actor: req.user._id,
      action: 'ITEM_UPDATED',
      entityType: 'Item',
      entityId: item._id,
      department: item.department._id,
      details: `Updated ${item.name} (${item.productId}) — available ${item.availableQuantity}/${item.totalQuantity}`,
    });

    res.json({
      success: true,
      message: 'Product updated successfully.',
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/items/:id/stock
 */
const updateStock = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (!checkDepartmentPermission(req.user, item.department)) {
      return res.status(403).json({
        success: false,
        message: 'You are only authorized to update stock in your assigned department.',
      });
    }

    const { totalQuantity, availableQuantity, status } = req.body;
    if (totalQuantity !== undefined) item.totalQuantity = Math.max(0, Number(totalQuantity));
    if (availableQuantity !== undefined) item.availableQuantity = Math.max(0, Number(availableQuantity));
    if (status !== undefined) item.status = status;

    if (item.availableQuantity > item.totalQuantity) {
      return res.status(400).json({
        success: false,
        message: 'Available quantity cannot exceed total quantity.',
      });
    }

    await item.save();
    await item.populate('department', 'name slug code accentColor iconName');

    if (item.status === 'Low Stock' || item.status === 'Out of Stock') {
      await notifyDepartmentStaff({
        departmentId: item.department._id,
        title: `Stock Alert: ${item.name}`,
        message: `${item.name} is now marked ${item.status} (${item.availableQuantity} remaining).`,
        type: 'stock',
        link: `/products/${item._id}`,
      });
    }

    await logActivity({
      actor: req.user._id,
      action: 'STOCK_UPDATED',
      entityType: 'Item',
      entityId: item._id,
      department: item.department._id,
      details: `Stock adjusted for ${item.name}: ${item.availableQuantity}/${item.totalQuantity} (${item.status})`,
    });

    res.json({
      success: true,
      message: 'Inventory stock updated.',
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/items/:id
 */
const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (!checkDepartmentPermission(req.user, item.department)) {
      return res.status(403).json({
        success: false,
        message: 'You are only authorized to delete products in your assigned department.',
      });
    }

    await item.deleteOne();

    await logActivity({
      actor: req.user._id,
      action: 'ITEM_DELETED',
      entityType: 'Item',
      entityId: item._id,
      department: item.department,
      details: `Deleted product ${item.name} (${item.productId})`,
    });

    res.json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getItems,
  getItemById,
  createItem,
  updateItem,
  updateStock,
  deleteItem,
};
