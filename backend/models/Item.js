const mongoose = require('mongoose');

const computeItemStatus = (totalQuantity, availableQuantity, currentStatus) => {
  if (currentStatus === 'Maintenance') return 'Maintenance';
  if (availableQuantity <= 0) return 'Out of Stock';
  const threshold = Math.max(2, Math.floor(totalQuantity * 0.2));
  if (availableQuantity <= threshold) return 'Low Stock';
  return 'Available';
};

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    productId: {
      type: String,
      required: [true, 'Unique product ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    slug: {
      type: String,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    categoryName: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Product image path is required'],
      trim: true,
    },
    totalQuantity: {
      type: Number,
      required: true,
      min: [0, 'Total quantity cannot be negative'],
    },
    availableQuantity: {
      type: Number,
      required: true,
      min: [0, 'Available quantity cannot be negative'],
    },
    unitPrice: {
      type: Number,
      default: 0,
      min: [0, 'Unit price cannot be negative'],
    },
    status: {
      type: String,
      enum: ['Available', 'Low Stock', 'Out of Stock', 'Maintenance'],
      default: 'Available',
    },
    isBorrowable: {
      type: Boolean,
      default: true,
    },
    isConsumable: {
      type: Boolean,
      default: false,
    },
    location: {
      type: String,
      default: 'Department Storage',
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

itemSchema.index({ department: 1, status: 1 });
itemSchema.index({ name: 'text', description: 'text', productId: 'text', categoryName: 'text' });

itemSchema.pre('save', function (next) {
  if (this.availableQuantity > this.totalQuantity) {
    this.availableQuantity = this.totalQuantity;
  }
  this.status = computeItemStatus(this.totalQuantity, this.availableQuantity, this.status);
  next();
});

itemSchema.statics.computeStatus = computeItemStatus;

module.exports = mongoose.model('Item', itemSchema);
