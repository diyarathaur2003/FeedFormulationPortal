const express = require("express");
const router = express.Router();
const { ClerkExpressRequireAuth } = require("@clerk/clerk-sdk-node");
const FeedController = require("./FeedController");

// Get all feeds
router.get("/getAll", ClerkExpressRequireAuth(), (req, res) => FeedController.getAllFeeds(req, res));

// Add new feed
router.post("/add", ClerkExpressRequireAuth(), (req, res) => FeedController.addFeed(req, res));

// Delete feed by ID
router.delete("/delete/:id", ClerkExpressRequireAuth(), (req, res) => FeedController.deleteFeed(req, res));

// Update feed by ID
router.put("/update/:id", ClerkExpressRequireAuth(), (req, res) => FeedController.updateFeed(req, res));

// Get feed by User's Clerk ID
router.get("/getByUserId", ClerkExpressRequireAuth(), (req, res) => FeedController.getFeedByUserId(req, res));

router.delete(
  "/recycle/delete/feeds/:id",
  (req, res, next) => {
    console.log(">>> incoming DELETE", req.originalUrl, "userId=", req.auth?.userId);
    next();
  },
  ClerkExpressRequireAuth(),
  (req, res) => FeedController.permanentlyDeleteFeed(req, res)
);

module.exports = router;
