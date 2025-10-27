// API BASE URL
const API_URL = 'http://localhost:5000/api';

// Get auction ID from URL
function getAuctionIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

// Show Alert
function showAlert(message, type = 'success') {
  const alertId = 'alert-' + Date.now();
  const alertHTML = `
    <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;

  const alertContainer = document.getElementById('alertContainer');
  if (alertContainer) {
    alertContainer.insertAdjacentHTML('beforeend', alertHTML);
    setTimeout(() => {
      const element = document.getElementById(alertId);
      if (element) element.remove();
    }, 5000);
  }
}

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

// Format date
function formatDate(date) {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Calculate time remaining
function calculateTimeRemaining(endTime) {
  const now = new Date();
  const end = new Date(endTime);
  const diff = end - now;

  if (diff <= 0) {
    return { expired: true, text: 'Auction Ended' };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  let text = '';
  if (days > 0) text += `${days}d `;
  if (hours > 0 || days > 0) text += `${hours}h `;
  if (minutes > 0 || hours > 0) text += `${minutes}m `;
  text += `${seconds}s`;

  return { expired: false, text };
}

// Fetch auction details
async function fetchAuctionDetails(auctionId) {
  try {
    const response = await fetch(`${API_URL}/auctions/${auctionId}`);
    if (!response.ok) throw new Error('Failed to fetch auction');
    return await response.json();
  } catch (error) {
    console.error('Error fetching auction:', error);
    showAlert('Failed to load auction details', 'danger');
    return null;
  }
}

// Render auction details
function renderAuctionDetails(data) {
  const { auction, bidHistory } = data;
  const timeRemaining = calculateTimeRemaining(auction.endTime);
  const statusBadgeClass = auction.status === 'active' ? 'badge-success' : auction.status === 'sold' ? 'badge-primary' : 'badge-danger';

  // Update page title
  document.title = auction.title + ' - AuctionHub';

  // Update auction image
  document.getElementById('auctionImage').src = auction.image;

  // Update seller info
  document.getElementById('sellerAvatar').src = auction.seller.avatar || 'https://via.placeholder.com/100';
  document.getElementById('sellerName').textContent = auction.seller.username;
  document.getElementById('sellerEmail').textContent = auction.seller.email;
  document.getElementById('sellerBalance').textContent = formatCurrency(auction.seller.balance);

  // Update auction details
  document.getElementById('auctionTitle').textContent = auction.title;
  document.getElementById('auctionDescription').textContent = auction.description;
  document.getElementById('categoryBadge').textContent = auction.category;
  document.getElementById('statusBadge').className = `badge ${statusBadgeClass}`;
  document.getElementById('statusBadge').textContent = auction.status.toUpperCase();

  // Update prices
  document.getElementById('startPrice').textContent = auction.startPrice.toFixed(2);
  document.getElementById('reservePrice').textContent = auction.reservePrice.toFixed(2);
  document.getElementById('currentBid').textContent = auction.currentBid.toFixed(2);
  document.getElementById('totalBids').textContent = auction.totalBids;

  // Update highest bidder
  if (auction.highestBidder) {
    document.getElementById('bidderName').textContent = `Highest Bid by ${auction.highestBidder.username}`;
  }

  // Update time remaining
  document.getElementById('timeLeft').textContent = timeRemaining.text;
  document.getElementById('minBidHint').textContent = `Minimum bid: ${formatCurrency(auction.currentBid + 1)}`;

  // Update form
  document.getElementById('bidAmount').min = auction.currentBid + 1;

  // Disable bid form if auction is not active
  const bidForm = document.getElementById('bidForm');
  if (auction.status !== 'active' || timeRemaining.expired) {
    bidForm.style.opacity = '0.5';
    bidForm.style.pointerEvents = 'none';
    showAlert('This auction is not active or has ended', 'warning');
  }

  // Render bid history
  renderBidHistory(bidHistory);

  // Update time remaining every second
  setInterval(() => {
    const timeRemaining = calculateTimeRemaining(auction.endTime);
    document.getElementById('timeLeft').textContent = timeRemaining.text;
    if (timeRemaining.expired && auction.status === 'active') {
      showAlert('Auction has ended!', 'warning');
      location.reload();
    }
  }, 1000);
}

// Render bid history
function renderBidHistory(bids) {
  const container = document.getElementById('bidHistoryContainer');

  if (bids.length === 0) {
    container.innerHTML = '<p class="text-muted text-center">No bids yet</p>';
    return;
  }

  const html = `
    <table class="table table-hover">
      <thead>
        <tr>
          <th>Bidder</th>
          <th>Amount</th>
          <th>Time</th>
        </tr>
      </thead>
      <tbody>
        ${bids
          .map(
            (bid) => `
          <tr>
            <td>
              <img src="${bid.bidder.avatar}" alt="${bid.bidder.username}" class="rounded-circle me-2" style="width: 30px; height: 30px;" />
              <strong>${bid.bidder.username}</strong>
            </td>
            <td class="text-success fw-bold">${formatCurrency(bid.bidAmount)}</td>
            <td class="text-muted small">${formatDate(bid.timestamp)}</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;

  container.innerHTML = html;
}

// Place bid
async function placeBid(e) {
  e.preventDefault();

  const auctionId = getAuctionIdFromURL();
  const bidderId = document.getElementById('bidderId').value.trim();
  const bidAmount = parseFloat(document.getElementById('bidAmount').value);

  if (!auctionId || !bidderId || !bidAmount) {
    showAlert('Please fill all fields', 'danger');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auctions/place-bid`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ auctionId, bidderId, bidAmount }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to place bid');
    }

    showAlert('✅ Bid placed successfully!', 'success');
    document.getElementById('bidForm').reset();

    // Reload auction details
    setTimeout(() => {
      loadAuctionDetails();
    }, 1000);
  } catch (error) {
    console.error('Error placing bid:', error);
    showAlert(error.message, 'danger');
  }
}

// Toggle watchlist
async function toggleWatchlist() {
  const auctionId = getAuctionIdFromURL();
  const userId = prompt('Enter your user ID to add to watchlist:');

  if (!userId) return;

  try {
    const response = await fetch(`${API_URL}/auctions/toggle-watchlist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ auctionId, userId }),
    });

    if (!response.ok) throw new Error('Failed to update watchlist');

    showAlert('✅ Watchlist updated!', 'success');
  } catch (error) {
    console.error('Error updating watchlist:', error);
    showAlert(error.message, 'danger');
  }
}

// Load auction details
async function loadAuctionDetails() {
  const auctionId = getAuctionIdFromURL();

  if (!auctionId) {
    showAlert('No auction ID provided', 'danger');
    return;
  }

  const data = await fetchAuctionDetails(auctionId);
  if (data) {
    renderAuctionDetails(data);
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadAuctionDetails();

  // Bid form submission
  document.getElementById('bidForm')?.addEventListener('submit', placeBid);

  // Watchlist button
  document.getElementById('watchlistBtn')?.addEventListener('click', toggleWatchlist);
});
