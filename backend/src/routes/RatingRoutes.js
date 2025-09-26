const express = require("express");
const router = express.Router();
const { ClerkExpressRequireAuth } = require("@clerk/clerk-sdk-node");
const RatingController = require("../controllers/RatingController");

router.post("/", ClerkExpressRequireAuth(), RatingController.upsert);

module.exports = router;
