// API BASE URL
const API_URL = 'http://localhost:5000/api';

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

// Get or create seller
async function getOrCreateSeller(username, email) {
  try {
    // First, check if user exists
    const allUsers = await fetch(`${API_URL}/users/all`).then((r) => r.json());
    let user = allUsers.find((u) => u.username === username || u.email === email);

    if (!user) {
      // Create new user
      const response = await fetch(`${API_URL}/users/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email }),
      });

      if (!response.ok) throw new Error('Failed to create user');
      user = await response.json();
    }

    return user;
  } catch (error) {
    console.error('Error getting/creating seller:', error);
    showAlert(error.message, 'danger');
    return null;
  }
}

// Update image preview
document.getElementById('image')?.addEventListener('change', function () {
  const url = this.value.trim();
  if (url) {
    document.getElementById('imagePreview').src = url;
    document.getElementById('imagePreview').onerror = function () {
      this.src = 'https://via.placeholder.com/400x300?text=Invalid+URL';
    };
  }
});

// Get seller info from user ID
async function loadSellerInfo() {
  const sellerId = document.getElementById('sellerId')?.value.trim();

  if (!sellerId) {
    document.getElementById('sellerName').value = '';
    return;
  }

  try {
    const response = await fetch(`${API_URL}/users/${sellerId}`);
    if (!response.ok) {
      throw new Error('User not found');
    }

    const user = await response.json();
    document.getElementById('sellerName').value = user.username;
  } catch (error) {
    console.error('Error loading seller info:', error);
    showAlert('User not found. Please enter a valid user ID or create a new account.', 'danger');
    document.getElementById('sellerName').value = '';
  }
}

// Submit form
async function handleCreateAuction(e) {
  e.preventDefault();

  const form = e.target;
  const sellerId = document.getElementById('sellerId').value.trim();
  const title = document.getElementById('title').value.trim();
  const description = document.getElementById('description').value.trim();
  const category = document.getElementById('category').value;
  const image = document.getElementById('image').value.trim();
  const startPrice = parseFloat(document.getElementById('startPrice').value);
  const reservePrice = parseFloat(document.getElementById('reservePrice').value);
  const duration = parseFloat(document.getElementById('duration').value);

  // Validation
  if (!sellerId || !title || !description || !category || !startPrice || !reservePrice || !duration) {
    showAlert('Please fill all required fields', 'danger');
    return;
  }

  if (startPrice <= 0 || reservePrice <= 0) {
    showAlert('Prices must be greater than 0', 'danger');
    return;
  }

  if (reservePrice < startPrice) {
    showAlert('Reserve price must be greater than or equal to starting price', 'danger');
    return;
  }

  // Submit
  try {
    // Get seller info
    const seller = await fetch(`${API_URL}/users/${sellerId}`).then((r) => r.json());
    if (!seller) {
      throw new Error('Seller not found');
    }

    // Create auction
    const response = await fetch(`${API_URL}/auctions/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        description,
        category,
        image: image || undefined,
        sellerId,
        startPrice,
        reservePrice,
        duration,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to create auction');
    }

    showAlert('✅ Auction created successfully!', 'success');
    form.reset();

    // Redirect to auction detail page after 2 seconds
    setTimeout(() => {
      window.location.href = `/auction-detail.html?id=${data._id}`;
    }, 2000);
  } catch (error) {
    console.error('Error creating auction:', error);
    showAlert(error.message, 'danger');
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // Load seller info when user ID changes
  document.getElementById('sellerId')?.addEventListener('blur', loadSellerInfo);

  // Handle form submission
  document.getElementById('createAuctionForm')?.addEventListener('submit', handleCreateAuction);

  // Image preview update
  document.getElementById('image')?.addEventListener('change', function () {
    const url = this.value.trim();
    if (url) {
      const img = document.getElementById('imagePreview');
      img.src = url;
      img.onerror = function () {
        this.src = 'https://via.placeholder.com/400x300?text=Invalid+URL';
      };
    }
  });
});
