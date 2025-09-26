const express = require("express");
const { ClerkExpressRequireAuth } = require("@clerk/clerk-sdk-node");
const ShareController = require("../controllers/ShareController");

function createShareRouter(type) {
  const controller = new ShareController(type);
  const router = express.Router();

  router.use(ClerkExpressRequireAuth());

  router.post("/:id/share", (req, res) => controller.share(req, res));
  router.get("/shared", (req, res) => controller.getShared(req, res));
  router.delete("/:id/unshare", (req, res) => controller.unshare(req, res));

  return router;
}

module.exports = createShareRouter;
