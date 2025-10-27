const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const connectDB = require('../config/database');

// Import routes
const userRoutes = require('./routes/userRoutes');
const auctionRoutes = require('./routes/auctionRoutes');

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from public folder
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/auctions', auctionRoutes);

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/auction-detail', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/auction-detail.html'));
});

app.get('/create-auction', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/create-auction.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════╗
  ║   🎯 AUCTION SYSTEM SERVER RUNNING ║
  ║   Port: ${PORT}                    ║
  ║   Database: MongoDB Local          ║
  ║   URL: http://localhost:${PORT}     ║
  ╚════════════════════════════════════╝
  `);
});

module.exports = app;
