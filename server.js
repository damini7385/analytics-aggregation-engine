const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const analyticsRoutes = require('./routes/analytics'); // Import Phase 3 route

dotenv.config();

const app = express();
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Successfully connected to MongoDB.'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Register your Analytics API Router
app.use('/', analyticsRoutes);

// Base healthcheck route
app.get('/', (req, res) => {
  res.send('Analytics Engine Server is Running.');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running live on port ${PORT}`);
});