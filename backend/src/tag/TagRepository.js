const db = require('../config/db');

class TagRepository {
  /**
   * Creates a tag if it doesn't exist. If it already exists, returns the existing row.
   * Returns: { id, name, created: boolean }
   */
  async createUnique(name) {
    const trimmed = String(name || '').trim();
    if (!trimmed) {
      const err = new Error('Tag name is required');
      err.status = 400;
      throw err;
    }

    try {
      const [res] = await db.query('INSERT INTO tags (name) VALUES (?)', [trimmed]);
      return { id: res.insertId, name: trimmed, created: true };
    } catch (e) {
      // MySQL duplicate key
      if (e && e.code === 'ER_DUP_ENTRY') {
        const [rows] = await db.query(
          'SELECT id, name FROM tags WHERE name = ? LIMIT 1',
          [trimmed]
        );
        const existing = rows[0];
        if (existing) return { id: existing.id, name: existing.name, created: false };
      }
      throw e;
    }
  }

  async listAll() {
    const [rows] = await db.query('SELECT id, name FROM tags ORDER BY name ASC');
    return rows;
  }

  async attachTagsToSpecies(speciesId, tagIds = []) {
    if (!Array.isArray(tagIds) || tagIds.length === 0) return 0;
    const values = tagIds.map(id => [speciesId, id]);
    const sql = 'INSERT IGNORE INTO species_tags (species_id, tag_id) VALUES ?';
    const [res] = await db.query(sql, [values]);
    return res.affectedRows || 0;
  }
}

module.exports = new TagRepository();
