const mongoose = require('mongoose');

const auctionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 500,
    },
    category: {
      type: String,
      enum: ['Electronics', 'Art', 'Collectibles', 'Jewelry', 'Real Estate', 'Vehicles', 'Other'],
      default: 'Other',
    },
    image: {
      type: String,
      default: 'https://via.placeholder.com/400x300?text=No+Image',
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startPrice: {
      type: Number,
      required: [true, 'Starting price is required'],
      min: [0.01, 'Price must be greater than 0'],
    },
    reservePrice: {
      type: Number,
      required: [true, 'Reserve price is required'],
      min: [0.01, 'Reserve price must be greater than 0'],
    },
    currentBid: {
      type: Number,
      default: function () {
        return this.startPrice;
      },
    },
    highestBidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'sold'],
      default: 'active',
    },
    startTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endTime: {
      type: Date,
      required: [true, 'End time is required'],
    },
    totalBids: {
      type: Number,
      default: 0,
    },
    watchedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for efficient queries
auctionSchema.index({ status: 1, endTime: 1 });
auctionSchema.index({ seller: 1 });
auctionSchema.index({ category: 1 });

module.exports = mongoose.model('Auction', auctionSchema);
