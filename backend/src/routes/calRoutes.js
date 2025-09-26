const express = require('express');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const CalController = require('../controllers/calController');

const router = express.Router();

// Frontend calls this endpoint: POST /api/feed/solve
router.post('/solve', ClerkExpressRequireAuth(), CalController.solveFeed);

module.exports = router;
