const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    auction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auction',
      required: true,
    },
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bidAmount: {
      type: Number,
      required: [true, 'Bid amount is required'],
      min: [0.01, 'Bid must be greater than 0'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    isAutomatic: {
      type: Boolean,
      default: false, // true if placed via automatic bidding system
    },
  },
  { timestamps: true }
);

// Index for efficient queries
bidSchema.index({ auction: 1, timestamp: -1 });
bidSchema.index({ bidder: 1 });

module.exports = mongoose.model('Bid', bidSchema);
