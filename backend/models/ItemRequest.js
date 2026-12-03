const mongoose = require('mongoose');

const itemRequestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Request title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    categoryName: {
      type: String,
      default: 'General',
      trim: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    estimatedQuantity: {
      type: Number,
      default: 1,
      min: [1, 'Quantity must be at least 1'],
    },
    urgency: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Approved', 'Rejected', 'Fulfilled'],
      default: 'Pending',
    },
    votesCount: {
      type: Number,
      default: 1,
      min: 0,
    },
    reviewNotes: {
      type: String,
      default: '',
      trim: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

itemRequestSchema.index({ department: 1, status: 1 });
itemRequestSchema.index({ votesCount: -1, createdAt: -1 });

module.exports = mongoose.model('ItemRequest', itemRequestSchema);
