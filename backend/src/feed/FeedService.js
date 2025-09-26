// /src/Feed/service.js
const db = require('../config/db');            // same pool as legacy
const logModel = require('../models/LogModel'); // preserves insertLog(...) contract

const feedRepository = require('./FeedRepository');
const feedValidator = require('./FeedValidator');
const feedMapper = require('./FeedMapper');

class FeedService {
  httpError(status, message, bodyOverride) {
    const err = new Error(message || 'Bad Request');
    err.status = status;
    err.body = bodyOverride || { success: false, message };
    return err;
  }

  /** GET /getAll */
  async getAllFeeds({ page, itemsPerPage, sortField, sortOrder, globalSearch }) {
    // Legacy semantics: page = slice start index, itemsPerPage = slice length (no DB LIMIT)
    const sliceStart = parseInt(page, 10) || 0;
    const sliceSize = parseInt(itemsPerPage, 10) || 50;
    const sortKey = sortField || 'feed_id';
    const sortDirection = (String(sortOrder || 'ASC').toUpperCase() === 'DESC') ? 'DESC' : 'ASC';
    const searchText = globalSearch || '';

    const flatRows = await feedRepository.selectAllFeedsJoined({ search: searchText });
    const grouped = feedMapper.groupFeedsRows(flatRows);

    // Same sort: nulls last; strings localeCompare
    grouped.sort((a, b) => {
      const A = a[sortKey];
      const B = b[sortKey];

      if (A == null) return 1;
      if (B == null) return -1;

      if (typeof A === 'string' && typeof B === 'string') {
        return sortDirection === 'ASC' ? A.localeCompare(B) : B.localeCompare(A);
      }
      return sortDirection === 'ASC' ? (A > B ? 1 : -1) : (A < B ? 1 : -1);
    });

    const totalRecords = grouped.length;
    const data = grouped.slice(sliceStart, sliceStart + sliceSize);
    return { data, totalRecords };
  }

  /** GET /getByUserId */
  async getFeedByUserId({ clerkId, page, itemsPerPage, sortField, sortOrder, globalSearch }) {
    const validClerkId = feedValidator.validateAndParseClerkId(clerkId);

    const currentPage = parseInt(page, 10) || 1;
    const perPage = parseInt(itemsPerPage, 10) || 50;
    const offset = (currentPage - 1) * perPage;
    const sortKey = sortField || 'id'; // mirrors legacy default
    const sortDirection = (String(sortOrder || 'ASC').toUpperCase() === 'DESC') ? 'DESC' : 'ASC';
    const searchText = globalSearch || '';

    const flatRows = await feedRepository.selectFeedsByClerkJoined({ clerkId: validClerkId, search: searchText });
    const grouped = feedMapper.groupFeedsRows(flatRows);

    grouped.sort((a, b) => {
      const A = a[sortKey];
      const B = b[sortKey];

      if (A == null) return 1;
      if (B == null) return -1;

      if (typeof A === 'string' && typeof B === 'string') {
        return sortDirection === 'ASC' ? A.localeCompare(B) : B.localeCompare(A);
      }
      return sortDirection === 'ASC' ? (A > B ? 1 : -1) : (A < B ? 1 : -1);
    });

    const totalRecords = grouped.length;
    const data = grouped.slice(offset, offset + perPage);

    return {
      success: true,
      data,
      totalRecords,
      itemsPerPage: perPage,
      currentPage
    };
  }

  /** POST /add */
  async addFeed({ clerkId, body, ip }) {
    const validClerkId = feedValidator.validateAndParseClerkId(clerkId);
    const { name, feed_description, species_id, weight_cat_id, ingredients } = feedValidator.validateAddPayload(body);

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      // Legacy created_at format: YYYY-MM-DD
      const createdAtDate = new Date().toISOString().slice(0, 10);
      const newFeedId = await feedRepository.insertFeed(connection, {
        name,
        feed_description,
        species_id,
        weight_cat_id,
        created_at: createdAtDate,
        clerk_id: validClerkId
      });

      await feedRepository.insertAssociations(connection, newFeedId, ingredients);

      await connection.commit();

      // Logging behaviour unchanged
      await logModel.insertLog(validClerkId, 'feed', `Added new feed: ${name}`, ip);

      return { success: true, feedId: newFeedId, message: 'Feed - ' + name + ' added successfully.' };
    } catch (error) {
      await connection.rollback();
      throw this.httpError(500, 'Something went wrong!', { success: false, message: 'Something went wrong!', error: error.message });
    } finally {
      connection.release();
    }
  }

  /** DELETE /delete/:id */
  async deleteFeed({ id, clerkId, ip }) {
    const feedId = feedValidator.validateAndParseFeedId(id);

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const feedName = await feedRepository.getFeedNameById(connection, feedId);
      if (!feedName) {
        await connection.rollback();
        throw this.httpError(404, 'Feed not found', { success: false, error: 'Feed not found' });
      }

      await feedRepository.deleteAssociationsByFeedId(connection, feedId);
      const affected = await feedRepository.deleteFeedById(connection, feedId);
      if (!affected) {
        await connection.rollback();
        throw this.httpError(404, 'Feed not found', { success: false, error: 'Feed not found' });
      }

      await connection.commit();

      await logModel.insertLog(clerkId, 'feed', `Deleted feed: ${feedName}`, ip);

      return { success: true, message: 'Feed and associated ingredients deleted successfully' };
    } catch (error) {
      await connection.rollback();
      throw this.httpError(500, 'Failed to delete feed', { success: false, error: 'Failed to delete feed' });
    } finally {
      connection.release();
    }
  }

  /** PUT /update/:id */
  async updateFeed({ id, clerkId, body, ip }) {
    const feedId = feedValidator.validateAndParseFeedId(id);
    const { name, feed_description, species_id, weight_cat_id, ingredients } = feedValidator.validateUpdatePayload(body);

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const oldFeedName = await feedRepository.getFeedNameById(connection, feedId);
      if (!oldFeedName) {
        await connection.rollback();
        throw this.httpError(404, 'Feed not found', { success: false, message: 'Feed not found' });
      }

      const updatedCount = await feedRepository.updateFeedById(connection, feedId, {
        name, feed_description, species_id, weight_cat_id
      });
      if (!updatedCount) {
        await connection.rollback();
        throw this.httpError(404, 'Feed not found', { success: false, message: 'Feed not found' });
      }

      await feedRepository.deleteAssociationsByFeedId(connection, feedId);
      await feedRepository.insertAssociations(connection, feedId, ingredients);

      await connection.commit();

      await logModel.insertLog(clerkId, 'feed', `Updated feed: ${oldFeedName} → ${name}`, ip);

      return { success: true, message: 'Feed - ' + name + ' Updated successfully.' };
    } catch (error) {
      await connection.rollback();
      throw this.httpError(500, 'Error updating feed', { success: false, message: 'Error updating feed', error: error.message });
    } finally {
      connection.release();
    }
  }

  /** DELETE /recycle/delete/feeds/:id */
  async permanentlyDeleteFeed({ clerkId, id, ip }) {
    if (!clerkId) {
      throw this.httpError(401, 'Unauthenticated or session expired', { success: false, message: 'Unauthenticated or session expired' });
    }
    const feedId = feedValidator.validateAndParseFeedId(id);

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const existsInRecycle = await feedRepository.recycleBinHas(connection, feedId);
      if (!existsInRecycle) {
        await connection.rollback();
        throw this.httpError(404, 'Feed not found in recycle bin', { success: false, message: 'Feed not found in recycle bin' });
      }

      await feedRepository.recycleBinDelete(connection, feedId);

      await connection.commit();

      await logModel.insertLog(clerkId, 'feed', `Permanently deleted feed ${feedId}`, ip);

      return { success: true, message: 'Feed permanently deleted.' };
    } catch (error) {
      await connection.rollback();
      throw this.httpError(500, 'Internal error', { success: false, message: 'Internal error', error: error.message });
    } finally {
      connection.release();
    }
  }
}

module.exports = new FeedService();
