const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Analytics = require('./models/Analytics');

dotenv.config();

const mockData = [
  // Electronics Actions
  { userId: "usr_01", action: "view", category: "electronics", value: 0, timestamp: new Date("2026-07-01T10:00:00Z") },
  { userId: "usr_02", action: "purchase", category: "electronics", value: 120, timestamp: new Date("2026-07-01T11:30:00Z") },
  { userId: "usr_03", action: "purchase", category: "electronics", value: 350, timestamp: new Date("2026-07-01T15:45:00Z") },
  { userId: "usr_04", action: "click", category: "electronics", value: 0, timestamp: new Date("2026-07-02T09:15:00Z") },
  
  // Clothing Actions
  { userId: "usr_01", action: "view", category: "clothing", value: 0, timestamp: new Date("2026-07-02T14:20:00Z") },
  { userId: "usr_05", action: "purchase", category: "clothing", value: 45, timestamp: new Date("2026-07-02T16:00:00Z") },
  { userId: "usr_02", action: "purchase", category: "clothing", value: 65, timestamp: new Date("2026-07-03T08:10:00Z") },
  
  // Books Actions
  { userId: "usr_06", action: "click", category: "books", value: 0, timestamp: new Date("2026-07-03T11:00:00Z") },
  { userId: "usr_03", action: "view", category: "books", value: 0, timestamp: new Date("2026-07-03T12:30:00Z") }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data to maintain clean test environments
    await Analytics.deleteMany({});
    console.log('Old analytics data cleared.');

    // Insert mock data records
    await Analytics.insertMany(mockData);
    console.log(`Successfully seeded ${mockData.length} records!`);

    // Gracefully disconnect
    await mongoose.disconnect();
    console.log('Database connection closed safely.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();