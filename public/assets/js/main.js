// API BASE URL
const API_URL = 'http://localhost:5000/api';

// Utility: Show Alert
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

  let text = '';
  if (days > 0) text += `${days}d `;
  if (hours > 0 || days > 0) text += `${hours}h `;
  text += `${minutes}m`;

  return { expired: false, text };
}

// Fetch auctions
async function fetchAuctions(filters = {}) {
  try {
    let url = `${API_URL}/auctions/all?status=active`;

    if (filters.category) url += `&category=${filters.category}`;
    if (filters.sortBy) url += `&sortBy=${filters.sortBy}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch auctions');

    return await response.json();
  } catch (error) {
    console.error('Error fetching auctions:', error);
    showAlert('Failed to load auctions', 'danger');
    return [];
  }
}

// Render auction card
function renderAuctionCard(auction) {
  const timeRemaining = calculateTimeRemaining(auction.endTime);
  const statusClass = timeRemaining.expired ? 'text-danger' : 'text-success';

  return `
    <div class="col-md-6 col-lg-4">
      <div class="card h-100 cursor-pointer" onclick="location.href='/auction-detail.html?id=${auction._id}'">
        <img src="${auction.image}" alt="${auction.title}" class="card-img-top" style="height: 200px; object-fit: cover;" />
        <div class="card-body">
          <h5 class="card-title">${auction.title}</h5>
          <p class="card-text text-truncate text-muted">${auction.description}</p>

          <div class="mb-2">
            <span class="badge badge-primary">${auction.category}</span>
            <span class="badge ${timeRemaining.expired ? 'badge-danger' : 'badge-success'}">${timeRemaining.text}</span>
          </div>

          <div class="row mb-2">
            <div class="col-6">
              <small class="text-muted d-block">Current Bid</small>
              <strong class="text-primary">${formatCurrency(auction.currentBid)}</strong>
            </div>
            <div class="col-6">
              <small class="text-muted d-block">Total Bids</small>
              <strong>${auction.totalBids}</strong>
            </div>
          </div>

          <small class="text-muted d-block">Seller: ${auction.seller.username}</small>
        </div>
        <div class="card-footer bg-light">
          <button class="btn btn-sm btn-primary w-100">View Details</button>
        </div>
      </div>
    </div>
  `;
}

// Load and display auctions
async function loadAuctions(filters = {}) {
  const container = document.getElementById('auctionsContainer');
  if (!container) return;

  container.innerHTML = '<div class="col-12 text-center"><div class="spinner"></div><p>Loading auctions...</p></div>';

  const auctions = await fetchAuctions(filters);

  if (auctions.length === 0) {
    container.innerHTML = '<div class="col-12 text-center"><p class="text-muted">No auctions found</p></div>';
    return;
  }

  container.innerHTML = auctions.map((auction) => renderAuctionCard(auction)).join('');
}

// Initialize home page
document.addEventListener('DOMContentLoaded', () => {
  loadAuctions();

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.category;
      document.getElementById('categoryFilter').value = category;
      loadAuctions({ category });
      window.scrollTo({ top: document.getElementById('auctions').offsetTop - 100, behavior: 'smooth' });
    });
  });

  // Search
  let searchTimeout;
  document.getElementById('searchInput')?.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      const query = e.target.value.toLowerCase();
      const cards = document.querySelectorAll('[data-auction-title]');
      cards.forEach((card) => {
        const title = card.dataset.auctionTitle.toLowerCase();
        card.parentElement.style.display = title.includes(query) ? '' : 'none';
      });
    }, 300);
  });

  // Category filter
  document.getElementById('categoryFilter')?.addEventListener('change', (e) => {
    loadAuctions({ category: e.target.value });
  });

  // Sort
  document.getElementById('sortBy')?.addEventListener('change', (e) => {
    loadAuctions({ sortBy: e.target.value });
  });
});

// Add data attributes to cards for search
document.addEventListener('auctionCardCreated', (e) => {
  e.target.dataset.auctionTitle = e.detail.title;
});
