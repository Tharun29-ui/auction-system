const Auction = require('../models/Auction');
const Bid = require('../models/Bid');
const User = require('../models/User');

// Create a new auction
exports.createAuction = async (req, res) => {
  try {
    const { title, description, category, image, sellerId, startPrice, reservePrice, duration } = req.body;

    if (!title || !description || !sellerId || !startPrice || !reservePrice || !duration) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const seller = await User.findById(sellerId);
    if (!seller) {
      return res.status(404).json({ error: 'Seller not found' });
    }

    const endTime = new Date(Date.now() + duration * 60 * 60 * 1000); // Convert hours to ms

    const auction = await Auction.create({
      title,
      description,
      category: category || 'Other',
      image: image || 'https://via.placeholder.com/400x300?text=No+Image',
      seller: sellerId,
      startPrice,
      reservePrice,
      currentBid: startPrice,
      endTime,
    });

    res.status(201).json(auction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all auctions with filter
exports.getAuctions = async (req, res) => {
  try {
    const { status = 'active', category, sortBy = '-createdAt' } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }
    if (category) {
      filter.category = category;
    }

    const auctions = await Auction.find(filter)
      .populate('seller', 'username email avatar')
      .populate('highestBidder', 'username email')
      .sort(sortBy);

    res.json(auctions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single auction by ID
exports.getAuctionById = async (req, res) => {
  try {
    const auction = await Auction.findById(req.params.id)
      .populate('seller', 'username email avatar balance')
      .populate('highestBidder', 'username email')
      .populate('watchedBy', 'username');

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Get bid history
    const bidHistory = await Bid.find({ auction: req.params.id })
      .populate('bidder', 'username email avatar')
      .sort('-timestamp')
      .limit(10);

    res.json({ auction, bidHistory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Place a bid
exports.placeBid = async (req, res) => {
  try {
    const { auctionId, bidderId, bidAmount } = req.body;

    if (!auctionId || !bidderId || !bidAmount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    if (auction.status !== 'active') {
      return res.status(400).json({ error: 'Auction is not active' });
    }

    if (new Date() > auction.endTime) {
      return res.status(400).json({ error: 'Auction has ended' });
    }

    const bidder = await User.findById(bidderId);
    if (!bidder) {
      return res.status(404).json({ error: 'Bidder not found' });
    }

    // Minimum bid validation
    const minimumBid = auction.currentBid + 1;
    if (bidAmount < minimumBid) {
      return res.status(400).json({ error: `Bid must be at least $${minimumBid}` });
    }

    // Check bidder balance
    if (bidder.balance < bidAmount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Check if bidder is not the seller
    if (bidder._id.toString() === auction.seller.toString()) {
      return res.status(400).json({ error: 'Seller cannot bid on their own auction' });
    }

    // Create bid
    const bid = await Bid.create({
      auction: auctionId,
      bidder: bidderId,
      bidAmount,
    });

    // Update auction
    auction.currentBid = bidAmount;
    auction.highestBidder = bidderId;
    auction.totalBids += 1;
    await auction.save();

    res.status(201).json({ bid, auction });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get bid history for an auction
exports.getBidHistory = async (req, res) => {
  try {
    const { auctionId } = req.params;
    const bids = await Bid.find({ auction: auctionId })
      .populate('bidder', 'username email avatar')
      .sort('-timestamp');

    res.json(bids);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Close auction
exports.closeAuction = async (req, res) => {
  try {
    const { auctionId } = req.params;
    const auction = await Auction.findById(auctionId);

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    if (auction.currentBid < auction.reservePrice) {
      auction.status = 'closed';
    } else {
      auction.status = 'sold';
    }

    await auction.save();
    res.json(auction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Add/remove from watchlist
exports.toggleWatchlist = async (req, res) => {
  try {
    const { auctionId, userId } = req.body;

    const auction = await Auction.findById(auctionId);
    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    const isWatched = auction.watchedBy.includes(userId);

    if (isWatched) {
      auction.watchedBy = auction.watchedBy.filter((id) => id.toString() !== userId);
    } else {
      auction.watchedBy.push(userId);
    }

    await auction.save();
    res.json(auction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get user's auctions
exports.getUserAuctions = async (req, res) => {
  try {
    const { userId } = req.params;
    const auctions = await Auction.find({ seller: userId })
      .populate('highestBidder', 'username email')
      .sort('-createdAt');

    res.json(auctions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update auction
exports.updateAuction = async (req, res) => {
  try {
    const { auctionId } = req.params;
    const updates = req.body;

    const auction = await Auction.findByIdAndUpdate(auctionId, updates, {
      new: true,
      runValidators: true,
    });

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    res.json(auction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete auction
exports.deleteAuction = async (req, res) => {
  try {
    const { auctionId } = req.params;
    const auction = await Auction.findByIdAndDelete(auctionId);

    if (!auction) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    // Also delete associated bids
    await Bid.deleteMany({ auction: auctionId });

    res.json({ message: 'Auction deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
