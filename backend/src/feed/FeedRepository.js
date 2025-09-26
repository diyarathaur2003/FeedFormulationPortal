const db = require('../config/db');

class FeedRepository {

   //Flat joined rows for the global list (/getAll). No DB-level pagination atm
  async selectAllFeedsJoined({ search = '' } = {}) {
    let whereSQL = '';
    const params = [];

    if (search) {
      const like = `%${search}%`;
      whereSQL = `
        WHERE f.name LIKE ?
           OR f.feed_description LIKE ?
           OR s.common_name LIKE ?
           OR w.category_name LIKE ?
           OR i.name LIKE ?
      `;
      params.push(like, like, like, like, like);
    }

    const [rows] = await db.query(
      `
      SELECT 
        f.id AS feed_id,
        f.name AS feed_name,
        f.feed_description,
        s.common_name AS species_name,
        w.category_name AS weight_category_name,
        f.created_at AS created_at,
        i.id AS ingredient_id,
        i.name AS ingredient_name,
        fia.percentage AS percentage,
        u.username AS created_by
      FROM feeds f
        LEFT JOIN species s ON f.species_id = s.id
        LEFT JOIN weight_category w ON f.weight_cat_id = w.id
        LEFT JOIN users u ON f.clerk_id = u.clerk_id
        JOIN feed_ingredient_association fia ON f.id = fia.feed_id
        JOIN ingredients i ON fia.ingredient_id = i.id
      ${whereSQL};
      `,
      params
    );
    return rows;
  }

  /**
   * Flat joined rows only for a specific clerkId (/getByUserId).
   */
  async selectFeedsByClerkJoined({ clerkId, search = '' }) {
    let searchSQL = '';
    const params = [clerkId];

    if (search) {
      const like = `%${search}%`;
      searchSQL = `
        AND (
          f.name LIKE ? OR
          f.feed_description LIKE ? OR
          s.common_name LIKE ? OR
          w.category_name LIKE ? OR
          i.name LIKE ?
        )
      `;
      params.push(like, like, like, like, like);
    }

    const [rows] = await db.query(
      `
      SELECT 
        f.id AS feed_id,
        f.name AS feed_name,
        f.feed_description,
        s.common_name AS species_name,
        w.category_name AS weight_category_name,
        f.created_at AS created_at,
        i.id AS ingredient_id,
        i.name AS ingredient_name,
        fia.percentage AS percentage,
        u.username AS created_by
      FROM feeds f
        LEFT JOIN species s ON f.species_id = s.id
        LEFT JOIN weight_category w ON f.weight_cat_id = w.id
        LEFT JOIN users u ON f.clerk_id = u.clerk_id
        JOIN feed_ingredient_association fia ON f.id = fia.feed_id
        JOIN ingredients i ON fia.ingredient_id = i.id
      WHERE f.clerk_id = ?
      ${searchSQL}
      `,
      params
    );
    return rows;
  }

  /** Insert a feed (TX connection required) and return the new id. */
  async insertFeed(connection, { name, feed_description, species_id, weight_cat_id, created_at, clerk_id }) {
    const [result] = await connection.execute(
      'INSERT INTO feeds (name, feed_description, species_id, weight_cat_id, created_at, clerk_id) VALUES (?, ?, ?, ?, ?, ?)',
      [name, feed_description, species_id, weight_cat_id, created_at, clerk_id]
    );
    return result.insertId;
  }

  /** Insert many feed_ingredient_association rows from { [ingredientId]: percentage } */
  async insertAssociations(connection, feedId, ingredientsObject) {
    if (!ingredientsObject) return;
    const sql = 'INSERT INTO feed_ingredient_association (feed_id, ingredient_id, percentage) VALUES (?, ?, ?)';
    for (const [ingredientId, percentage] of Object.entries(ingredientsObject)) {
      await connection.execute(sql, [feedId, ingredientId, percentage]);
    }
  }

  /** Get the feed name (for logging / messages). */
  async getFeedNameById(connection, feedId) {
    const [rows] = await connection.query('SELECT name FROM feeds WHERE id = ?', [feedId]);
    return rows.length ? rows[0].name : null;
  }

  /** Delete all associations for a feed. */
  async deleteAssociationsByFeedId(connection, feedId) {
    await connection.query('DELETE FROM feed_ingredient_association WHERE feed_id = ?', [feedId]);
  }

  /** Delete a feed row; returns affectedRows. */
  async deleteFeedById(connection, feedId) {
    const [result] = await connection.query('DELETE FROM feeds WHERE id = ?', [feedId]);
    return result.affectedRows;
  }

  /** Update a feed; returns affectedRows. */
  async updateFeedById(connection, feedId, { name, feed_description, species_id, weight_cat_id }) {
    const [result] = await connection.query(
      'UPDATE feeds SET name = ?, feed_description = ?, species_id = ?, weight_cat_id = ? WHERE id = ?',
      [name, feed_description, species_id, weight_cat_id, feedId]
    );
    return result.affectedRows;
  }

  /** Recycle bin helpers */
  async recycleBinHas(connection, feedId) {
    const [rows] = await connection.query('SELECT id FROM softdelete_feeds WHERE id = ?', [feedId]);
    return rows.length > 0;
  }

  async recycleBinDelete(connection, feedId) {
    await connection.query('DELETE FROM softdelete_feeds WHERE id = ?', [feedId]);
  }
}

module.exports = new FeedRepository();
