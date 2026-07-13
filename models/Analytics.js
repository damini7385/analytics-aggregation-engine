const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true // Single index for quick user-specific lookups
  },
  action: {
    type: String,
    required: true,
    enum: ['click', 'view', 'purchase', 'signup', 'login'] // Standardizes expected user actions
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  value: {
    type: Number,
    default: 0 // Useful for tracking revenue, duration, or amounts to sum/average
  },
  timestamp: {
    type: Date,
    default: Date.now,
    required: true
  }
});

// CRITICAL FOR CRITERIA #3: Compound Index for Heavy Aggregation Performance
// This optimizes queries filtering by time ranges, then filtering/grouping by category and action.
AnalyticsSchema.index({ timestamp: 1, category: 1, action: 1 });

module.exports = mongoose.model('Analytics', AnalyticsSchema);