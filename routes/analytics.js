const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');

// (Keep the buildAnalyticsPipeline function from Phase 2 right here)
const buildAnalyticsPipeline = (startDate, endDate, category, page, limit) => {
  // ... (Phase 2 pipeline code remains here)
  const pipeline = [];
  
  const matchStage = {
    timestamp: { $gte: new Date(startDate), $lte: new Date(endDate) }
  };
  if (category) matchStage.category = category;
  pipeline.push({ $match: matchStage });

  pipeline.push({
    $group: {
      _id: {
        date: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
        category: "$category",
        action: "$action"
      },
      totalActions: { $sum: 1 },
      totalValue: { $sum: "$value" },
      avgValue: { $avg: "$value" }
    }
  });

  pipeline.push({ $sort: { "_id.date": -1, "_id.category": 1 } });

  pipeline.push({
    $facet: {
      metadata: [{ $count: "totalRecords" }],
      data: [
        { $skip: (page - 1) * limit },
        { $limit: limit }
      ]
    }
  });

  return pipeline;
};

// ==========================================
// NEW: THE REST ENDPOINT HANDLER
// ==========================================
router.get('/api/analytics', async (req, res) => {
  try {
    // 1. Extract query parameters
    let { startDate, endDate, category, page, limit } = req.query;

    // 2. CRITICAL FIX: Ensure clean, strictly parsed Integer data types
    // Using Math.max(1, ...) ensures a user can never pass 0 or a negative number
    const cleanPage = Math.max(1, parseInt(page, 10) || 1);
    const cleanLimit = Math.max(1, parseInt(limit, 10) || 10);
    
    // 3. Clean date logic strings
    if (startDate) {
      if (startDate.length === 10) startDate = `${startDate}T00:00:00.000Z`;
    } else {
      startDate = "2026-07-01T00:00:00.000Z";
    }

    if (endDate) {
      if (endDate.length === 10) endDate = `${endDate}T23:59:59.999Z`;
    } else {
      endDate = "2026-07-10T23:59:59.999Z";
    }

    // 4. Pass the cleaned integer variables to your pipeline generator
    const pipeline = buildAnalyticsPipeline(startDate, endDate, category, cleanPage, cleanLimit);

    // 5. Execute aggregation query
    const aggregationResult = await Analytics.aggregate(pipeline);

    // 6. Unpack the results safely
    const totalRecords = aggregationResult[0]?.metadata[0]?.totalRecords || 0;
    const cleanData = aggregationResult[0]?.data || [];

    // 7. Send final response
    return res.status(200).json({
      success: true,
      metrics: {
        currentPage: cleanPage,
        perPage: cleanLimit,
        totalPages: Math.ceil(totalRecords / cleanLimit),
        totalMatchingGroups: totalRecords
      },
      results: cleanData
    });

  } catch (error) {
    console.error("Aggregation Engine Error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal Server Error",
      message: error.message
    });
  }
});
// Export the router module so server.js can see it
module.exports = router;