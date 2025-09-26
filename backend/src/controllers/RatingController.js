const RatingModel = require("../models/RatingModel");
const pool = require("../config/db");

class RatingController {
  async upsert(req, res) {
    try {
      const { species_id, rating, comment } = req.body;
      if (!species_id || typeof rating === "undefined") {
        return res
          .status(400)
          .json({
            success: false,
            message: "species_id and rating are required",
          });
      }

      const clerkId = req.auth?.userId;
      if (!clerkId) {
        return res
          .status(401)
          .json({ success: false, message: "Unauthorized" });
      }

      const [userRows] = await pool.query(
        "SELECT id FROM users WHERE clerk_id = ? LIMIT 1",
        [clerkId]
      );
      const user = userRows[0];
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      const ok = await RatingModel.upsertUserSpeciesRating({
        userId: user.id,
        speciesId: Number(species_id),
        rating: Number(rating),
        comment: comment || null,
      });

      if (!ok) {
        return res
          .status(500)
          .json({ success: false, message: "Failed to save rating" });
      }

      return res.status(200).json({ success: true, message: "Rating saved" });
    } catch (err) {
      console.error("Rating upsert error:", err);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  }
}

module.exports = new RatingController();
