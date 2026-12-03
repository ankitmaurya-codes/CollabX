const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ItemRequest',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate votes by the same user on the same request
voteSchema.index({ request: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
