const db = require('../config/db');

class RatingModel {
  async upsertUserSpeciesRating({ userId, speciesId, rating, comment }) {
    const sanitizedRating = Math.max(0, Math.min(5, Number(rating) || 0));
    const sql = `
      INSERT INTO ratings (user_id, species_id, rating, comment)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment), updated_at = CURRENT_TIMESTAMP
    `;
    const [result] = await db.query(sql, [userId, speciesId, sanitizedRating, comment || null]);
    return result.affectedRows > 0;
  }

  async getSpeciesAverage(speciesId) {
    const [rows] = await db.query('SELECT AVG(rating) AS avg_rating, COUNT(*) AS count FROM ratings WHERE species_id = ?', [speciesId]);
    return rows[0] || { avg_rating: null, count: 0 };
  }
}

module.exports = new RatingModel();


