const db = require('../config/db');

/**
 * ALL basic CRUD operation for the species domain can be found here
 */
class SpeciesRepository {
  constructor() {
    this.ALLOWED_SORT = new Set(['id', 'common_name', 'scientific_name', 'source']);
    this.ALLOWED_SORT_WITH_JOIN = new Set(['s.id', 's.common_name', 's.scientific_name', 'wc.category_name']);

    this.tables = {
      active: {
        name: 'species',
        fields: 'id, common_name, scientific_name, source, general_info, images',
        allowed: new Set(['id','common_name','scientific_name','source']),
        defaultSort: 'id',
        defaultOrder: 'ASC',
      },
      deleted: {
        name: 'softDelete_species',
        fields: 'id, common_name, scientific_name, source, general_info, images, deleted_at',
        allowed: new Set(['id','common_name','scientific_name','deleted_at']),
        defaultSort: 'deleted_at',
        defaultOrder: 'DESC',
      }
    };

  }

  // ---------- CREATE ----------
  async existsByCommonName(common_name) {
    const [rows] = await db.query(
      'SELECT id FROM species WHERE common_name = ? LIMIT 1',
      [common_name]
    );
    return rows.length > 0;
  }

  async insertSpecies({ common_name, scientific_name, source = null, general_info = null, images = null }) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const [result] = await connection.query(
        'INSERT INTO species (common_name, scientific_name, source, general_info, images) VALUES (?, ?, ?, ?, ?)',
        [
          common_name,
          scientific_name,
          source ?? null,
          general_info ?? null,
          Array.isArray(images) ? images.join(',') : images ?? null,
        ]
      );

      await connection.commit();
      return result.insertId;
    } catch (e) {
      await connection.rollback();
      throw e;
    } finally {
      connection.release();
    }
  }

  // ---------- DELETE + dependents ----------
  async deleteWithDependencies(speciesId) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const [speciesRows] = await connection.query(
        'SELECT id FROM species WHERE id = ? FOR UPDATE',
        [speciesId]
      );
      if (!speciesRows.length) {
        await connection.rollback();
        return { success: false, error: 'Species not found' };
      }

      const [feeds] = await connection.query(
        'SELECT id FROM feeds WHERE species_id = ?',
        [speciesId]
      );
      const feedIds = feeds.map(f => f.id);

      if (feedIds.length > 0) {
        await connection.query(
          'DELETE FROM feed_ingredient_association WHERE feed_id IN (?)',
          [feedIds]
        );
        await connection.query('DELETE FROM feeds WHERE species_id = ?', [speciesId]);
      }

      const [delRes] = await connection.query('DELETE FROM species WHERE id = ?', [speciesId]);
      if (!delRes.affectedRows) {
        await connection.rollback();
        return { success: false, error: 'Failed to delete species' };
      }

      await connection.commit();
      return { success: true };
    } catch (e) {
      await connection.rollback();
      throw e;
    } finally {
      connection.release();
    }
  }

  // ---------- RESTORE FROM RECYCLE BIN ----------
  async restoreFromRecycleBin(speciesId) {
    const cnn = await db.getConnection();
    try {
      await cnn.beginTransaction();

      const [trashRows] = await cnn.query(
        `SELECT id, common_name, scientific_name, source, general_info, images
           FROM softDelete_species
          WHERE id = ?`,
        [speciesId]
      );
      if (!trashRows.length) {
        await cnn.rollback();
        return { success: false, code: 404, message: 'Species not found in recycle bin' };
      }
      const row = trashRows[0];

      const [live] = await cnn.query('SELECT id FROM species WHERE id = ?', [speciesId]);
      if (live.length) {
        await cnn.rollback();
        return { success: false, code: 409, message: 'A species with this id already exists' };
      }

      await cnn.query(
        `INSERT INTO species (id, common_name, scientific_name, source, general_info, images)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [row.id, row.common_name, row.scientific_name, row.source, row.general_info, row.images]
      );
      await cnn.query('DELETE FROM softDelete_species WHERE id = ?', [speciesId]);

      await cnn.commit();
      return { success: true, data: row };
    } catch (e) {
      await cnn.rollback();
      throw e;
    } finally {
      cnn.release();
    }
  }

  // ---------- LISTS ----------
  //Shared list builder used by list() and listDeleted()
  async _listBy(tableCfg, {
    page = 1,
    itemsPerPage = 50,
    search = '',
    sortBy = tableCfg.defaultSort,
    sortOrder = tableCfg.defaultOrder
  } = {}) {
    const offset = (page - 1) * itemsPerPage;

    const sortCol = tableCfg.allowed.has(sortBy) ? sortBy : tableCfg.defaultSort;
    const order   = String(sortOrder).toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const cond = [];
    const vals = [];

    if (search && search.trim()) {
      const like = `%${search}%`;
      cond.push('(common_name LIKE ? OR scientific_name LIKE ?)');
      vals.push(like, like);
    }
    const whereClause = cond.length ? `WHERE ${cond.join(' AND ')}` : '';

    const listSql  = `SELECT ${tableCfg.fields} FROM ${tableCfg.name} ${whereClause} ORDER BY ${sortCol} ${order} LIMIT ? OFFSET ?`;
    const countSql = `SELECT COUNT(*) AS total FROM ${tableCfg.name} ${whereClause}`;

    const [rows]  = await db.query(listSql,  [...vals, itemsPerPage, offset]);
    const [count] = await db.query(countSql, vals);

    return { rows, total: count[0]?.total || 0, itemsPerPage, currentPage: page };
  }

  async list(opts) {
    return this._listBy(this.tables.active, opts);
  }

  async listDeleted(opts) {
    return this._listBy(this.tables.deleted, opts);
  }

  async listWithDietSpecs({ page = 1, itemsPerPage = 50, search = '', sortBy = 's.id', sortOrder = 'ASC' }) {
    const offset = (page - 1) * itemsPerPage;
    const sortBySafe = this.ALLOWED_SORT_WITH_JOIN.has(sortBy) ? sortBy : 's.id';
    const sortOrderSafe = String(sortOrder).toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const cond = [];
    const vals = [];
    if (search && search.trim()) {
      cond.push('(s.common_name LIKE ? OR s.scientific_name LIKE ?)');
      const like = `%${search}%`;
      vals.push(like, like);
    }
    const whereClause = cond.length ? `WHERE ${cond.join(' AND ')}` : '';

    const sql = `
      SELECT 
        s.id AS species_id,
        s.common_name,
        s.scientific_name,
        s.source,
        s.general_info,
        wc.id AS weight_cat_id,
        wc.category_name,
        ds.protein_min, ds.protein_max,
        ds.lipid_min, ds.lipid_max,
        ds.gross_energy_min, ds.gross_energy_max,
        ds.phosphorus_min, ds.phosphorus_max,
        ds.lcPUFA_min, ds.lcPUFA_max
      FROM species s
      LEFT JOIN diet_specification ds ON s.id = ds.species_id
      LEFT JOIN weight_category wc ON ds.weight_cat_id = wc.id
      ${whereClause}
      ORDER BY ${sortBySafe} ${sortOrderSafe}
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.query(sql, [...vals, itemsPerPage, offset]);

    const [countRows] = await db.query(`SELECT COUNT(*) AS total FROM species s ${whereClause}`, vals);
    return { rows, total: countRows[0]?.total ?? 0, itemsPerPage, currentPage: page };
  }

  // ---------- READ / UPDATE ----------
  async findById(id) {
    const [rows] = await db.query('SELECT * FROM species WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async updateDynamic(id, patch) {
    const fields = [];
    const vals = [];
    if (patch.common_name !== undefined) { fields.push('common_name = ?'); vals.push(patch.common_name); }
    if (patch.scientific_name !== undefined) { fields.push('scientific_name = ?'); vals.push(patch.scientific_name); }
    if (patch.source !== undefined) { fields.push('source = ?'); vals.push(patch.source); }
    if (patch.general_info !== undefined) { fields.push('general_info = ?'); vals.push(patch.general_info); }

    if (!fields.length) return { affectedRows: 0 };
    vals.push(id);

    const [res] = await db.query(`UPDATE species SET ${fields.join(', ')} WHERE id = ?`, vals);
    return { affectedRows: res.affectedRows };
  }

  // ---------- PERMANENT DELETE FROM RECYCLE BIN (BE017) ----------
  async permanentlyDeleteFromRecycleBin(speciesId) {
    const cnn = await db.getConnection();
    try {
      await cnn.beginTransaction();

      // Ensure it exists in recycle bin
      const [rows] = await cnn.query(
        'SELECT id FROM softDelete_species WHERE id = ? FOR UPDATE',
        [speciesId]
      );
      if (!rows.length) {
        await cnn.rollback();
        return { success: false, code: 404, message: 'Species not found in recycle bin' };
      }

      // Hard delete from recycle bin
      await cnn.query('DELETE FROM softDelete_species WHERE id = ?', [speciesId]);

      await cnn.commit();
      return { success: true };
    } catch (e) {
      await cnn.rollback();
      throw e;
    } finally {
      cnn.release();
    }
  }



}

module.exports = SpeciesRepository;
