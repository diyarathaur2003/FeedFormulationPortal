const express = require("express");
const router = express.Router();
const { ClerkExpressRequireAuth } = require("@clerk/clerk-sdk-node");
const TagController = require('./TagController');

router.post("/", ClerkExpressRequireAuth(), TagController.create);
router.get("/", ClerkExpressRequireAuth(), TagController.list);

module.exports = router;
