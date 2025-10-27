const express = require('express');
const auctionController = require('../controllers/auctionController');

const router = express.Router();

router.post('/create', auctionController.createAuction);
router.get('/all', auctionController.getAuctions);
router.get('/:id', auctionController.getAuctionById);
router.post('/place-bid', auctionController.placeBid);
router.get('/:auctionId/bids', auctionController.getBidHistory);
router.post('/toggle-watchlist', auctionController.toggleWatchlist);
router.get('/user/:userId', auctionController.getUserAuctions);
router.put('/:auctionId', auctionController.updateAuction);
router.delete('/:auctionId', auctionController.deleteAuction);
router.put('/:auctionId/close', auctionController.closeAuction);

module.exports = router;
