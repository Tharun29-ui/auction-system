# 🎯 AuctionHub - Online Auction System

A full-featured web application for buying and selling items through bidding. Built with **HTML, CSS, Bootstrap, JavaScript, Node.js, Express, and MongoDB**.

---

## 📋 Features

✅ **User Management**
- Create user accounts
- User balance tracking
- Seller profiles with avatar

✅ **Auction Management**
- Create new auctions with details
- Browse active auctions with filters
- Search and sort auctions
- View auction details and bid history

✅ **Bidding System**
- Place bids on auctions
- Real-time bid validation
- Bid history tracking
- Minimum bid enforcement
- Reserve price handling

✅ **Watchlist**
- Add/remove auctions from watchlist
- Track interested items

✅ **Auction Status**
- Active auctions
- Auto-close auctions at expiration
- Sold/Unsold status tracking

✅ **Responsive Design**
- Mobile-friendly interface
- Bootstrap grid system
- Beautiful UI with modern styling

---

## 🏗️ Project Structure

```
auction-system/
├── server/
│   ├── models/
│   │   ├── User.js          # User schema
│   │   ├── Auction.js       # Auction schema
│   │   └── Bid.js           # Bid schema
│   ├── controllers/
│   │   ├── userController.js
│   │   └── auctionController.js
│   ├── routes/
│   │   ├── userRoutes.js
│   │   └── auctionRoutes.js
│   ├── middleware/          # Custom middleware
│   └── server.js            # Main server file
├── public/
│   ├── index.html           # Home page
│   ├── auction-detail.html  # Auction detail page
│   ├── create-auction.html  # Create auction page
│   └── assets/
│       ├── css/
│       │   └── style.css    # Global styles
│       ├── js/
│       │   ├── main.js
│       │   ├── auction-detail.js
│       │   └── create-auction.js
│       └── images/          # Image assets
├── config/
│   └── database.js          # MongoDB connection
├── .env                     # Environment variables
├── package.json             # Dependencies
└── README.md               # This file
```

---

## 🛠️ Installation & Setup

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** (comes with Node.js)
- **MongoDB** (local or Atlas)

### Step 1: Clone the Repository
```bash
git clone https://github.com/Tharun29-ui/auction-system.git
cd auction-system
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Setup Environment Variables
Create a `.env` file in the root directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/auction-system
DB_NAME=auction-system
APP_URL=http://localhost:5000
```

### Step 4: Start MongoDB
**Option A: Local MongoDB**
```bash
mongod
```

**Option B: MongoDB Atlas (Cloud)**
Update `.env` with your MongoDB Atlas connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/auction-system
```

### Step 5: Start the Server
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The server will start at **http://localhost:5000**

---

## 📡 API Endpoints

### Users
- `POST /api/users/create` - Create/get user
- `GET /api/users/all` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/update-balance` - Update user balance

### Auctions
- `POST /api/auctions/create` - Create auction
- `GET /api/auctions/all` - Get all auctions (with filters)
- `GET /api/auctions/:id` - Get auction details
- `POST /api/auctions/place-bid` - Place a bid
- `GET /api/auctions/:auctionId/bids` - Get bid history
- `POST /api/auctions/toggle-watchlist` - Add/remove from watchlist
- `GET /api/auctions/user/:userId` - Get user's auctions
- `PUT /api/auctions/:auctionId` - Update auction
- `DELETE /api/auctions/:auctionId` - Delete auction
- `PUT /api/auctions/:auctionId/close` - Close auction

---

## 🗄️ Database Schema

### User Schema
```javascript
{
  username: String (required, unique),
  email: String (required, unique),
  avatar: String,
  balance: Number (default: 5000),
  createdAt: Date
}
```

### Auction Schema
```javascript
{
  title: String (required),
  description: String (required),
  category: String (enum),
  image: String,
  seller: ObjectId (ref: User),
  startPrice: Number (required),
  reservePrice: Number (required),
  currentBid: Number,
  highestBidder: ObjectId (ref: User),
  status: String (enum: ['active', 'closed', 'sold']),
  startTime: Date,
  endTime: Date (required),
  totalBids: Number,
  watchedBy: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

### Bid Schema
```javascript
{
  auction: ObjectId (ref: Auction),
  bidder: ObjectId (ref: User),
  bidAmount: Number (required),
  timestamp: Date,
  isAutomatic: Boolean
}
```

---

## 🚀 Usage Guide

### 1. Create an Account (User)
- Go to home page
- User ID will be assigned automatically when you create an auction
- Or manually create via API:
```bash
curl -X POST http://localhost:5000/api/users/create \
  -H "Content-Type: application/json" \
  -d '{"username":"john","email":"john@example.com"}'
```

### 2. Create an Auction
- Click "+ Create Auction" button
- Fill in item details (title, description, image)
- Set starting price and reserve price
- Choose auction duration (1 hour to 1 week)
- Submit to go live

### 3. Browse & Bid
- View all active auctions on home page
- Filter by category or search
- Click on auction to view details
- Place a bid (must be higher than current bid)
- Bid history updates in real-time

### 4. Monitor Auction
- Watch time remaining countdown
- See bid history with bidder info
- Add auction to watchlist for tracking

---

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Updates**: Auction timers update every second
- **Beautiful Cards**: Bootstrap-styled auction cards with hover effects
- **Form Validation**: Client-side validation with user feedback
- **Loading States**: Spinner while fetching data
- **Alert Messages**: Success/error notifications
- **Professional Styling**: Modern gradient backgrounds and shadows

---

## 🔒 Security Features

- Input validation on client and server
- MongoDB injection prevention via Mongoose
- CORS enabled for cross-origin requests
- Environment variables for sensitive data
- Bid amount validation (must be > current bid)
- Seller cannot bid on own auction
- User balance verification

---

## 📝 Sample Test Data

**Create Sample Users:**
```bash
# User 1
curl -X POST http://localhost:5000/api/users/create \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","email":"alice@example.com"}'

# User 2
curl -X POST http://localhost:5000/api/users/create \
  -H "Content-Type: application/json" \
  -d '{"username":"bob","email":"bob@example.com"}'
```

**Create Sample Auction:**
```bash
curl -X POST http://localhost:5000/api/auctions/create \
  -H "Content-Type: application/json" \
  -d '{
    "title":"iPhone 15 Pro Max",
    "description":"Brand new in box, never opened",
    "category":"Electronics",
    "sellerId":"USER_ID_HERE",
    "startPrice":500,
    "reservePrice":700,
    "duration":24
  }'
```

---

## 🧪 Testing with Postman

1. Import the endpoints from the API section
2. Set base URL to `http://localhost:5000`
3. Test each endpoint individually
4. Use the sample data provided above

---

## 📱 Frontend Pages

### 1. **Home Page** (`/`)
- Browse all active auctions
- Filter by category
- Search auctions
- Sort by price, time, etc.

### 2. **Auction Detail** (`/auction-detail.html?id=AUCTION_ID`)
- View auction image and details
- Seller information
- Current bid and bid history
- Place bid form
- Time remaining countdown

### 3. **Create Auction** (`/create-auction.html`)
- Form to create new auction
- Image preview
- FAQ section
- Duration selection

---

## 🐛 Troubleshooting

### MongoDB Connection Error
- Check if MongoDB is running: `mongod`
- Verify connection string in `.env`
- Check firewall settings if using MongoDB Atlas

### Port Already in Use
- Change `PORT` in `.env` to another value (e.g., 5001)
- Or kill process: `lsof -i :5000` and `kill -9 PID`

### CORS Errors
- Make sure frontend URL matches `APP_URL` in `.env`
- Check if CORS middleware is enabled in server.js

### Bids Not Showing
- Refresh page
- Check browser console for errors
- Verify MongoDB contains bid documents

---

## 🚢 Deployment

### Deploy Backend (Heroku)
```bash
heroku create your-app-name
heroku config:set MONGODB_URI=your_mongodb_uri
git push heroku main
```

### Deploy Frontend (Netlify)
1. Push frontend to GitHub
2. Connect repository to Netlify
3. Set build command: (none needed, it's static)
4. Update `API_URL` in JavaScript to production backend URL

### Deploy Frontend (Vercel)
```bash
npm install -g vercel
vercel
```

---

## 📚 Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript ES6+, Bootstrap 5
- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose ODM
- **Version Control**: Git, GitHub
- **Tools**: Postman, Git Bash

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m "Add your feature"`
4. Push to branch: `git push origin feature/your-feature`
5. Submit a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

---

## 👨‍💻 Author

**Tharun29-ui**
- GitHub: [@Tharun29-ui](https://github.com/Tharun29-ui)
- Email: tharun@example.com

---

## 💡 Future Enhancements

- 🔔 Real-time notifications with Socket.io
- 💳 Payment integration (Stripe/PayPal)
- ⭐ User ratings and reviews
- 🏆 Badges and achievements
- 📊 Analytics dashboard
- 🔐 JWT authentication
- 📧 Email notifications
- 🌙 Dark mode
- 🗺️ Geolocation-based auctions

---

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Email: tharun@example.com
- Check FAQ in Create Auction page

---

**Happy Bidding! 🎯🏆**
