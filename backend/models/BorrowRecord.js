const mongoose = require('mongoose');

const borrowRecordSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: [1, 'Borrow quantity must be at least 1'],
    },
    borrowDate: {
      type: Date,
      default: Date.now,
    },
    expectedReturnDate: {
      type: Date,
      required: [true, 'Expected return date is required'],
    },
    actualReturnDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Borrowed', 'Returned', 'Overdue'],
      default: 'Pending',
    },
    purpose: {
      type: String,
      required: [true, 'Purpose is required'],
      trim: true,
      maxlength: [400, 'Purpose cannot exceed 400 characters'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

borrowRecordSchema.index({ user: 1, status: 1 });
borrowRecordSchema.index({ department: 1, status: 1 });
borrowRecordSchema.index({ expectedReturnDate: 1, status: 1 });

module.exports = mongoose.model('BorrowRecord', borrowRecordSchema);
