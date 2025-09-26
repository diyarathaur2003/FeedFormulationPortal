//Does what its name suggests :)
class FeedValidator {
  throwHttpError(status, body) {
    const error = new Error(body?.message || 'Bad Request');
    error.status = status;
    error.body = body;
    throw error;
  }

  validateAndParseFeedId(idValue) {
    const feedId = parseInt(idValue, 10);
    if (isNaN(feedId)) {
      this.throwHttpError(400, { success: false, message: 'Invalid feed ID format' });
    }
    return feedId;
  }

  validateAndParseClerkId(clerkId) {
    if (!clerkId) {
      this.throwHttpError(400, { success: false, message: 'Missing required parameter: clerkId' });
    }
    if (!/^user_[a-zA-Z0-9]+$/.test(clerkId)) {
      this.throwHttpError(400, { success: false, message: 'Invalid clerkId format' });
    }
    return clerkId;
  }

  validateAddPayload(payload = {}) {
    const { name, feed_description, species_id, weight_cat_id, ingredients } = payload;

    const errors = [];
    if (!name) errors.push('Feed name is required.');
    if (!feed_description) errors.push('Feed description is required.');
    if (!ingredients || typeof ingredients !== 'object') errors.push('Ingredients must be provided in an object format.');

    if (errors.length) {
      this.throwHttpError(400, { success: false, errors });
    }
    return { name, feed_description, species_id, weight_cat_id, ingredients };
  }

  validateUpdatePayload(payload = {}) {
    const { name, feed_description, species_id, weight_cat_id, ingredients } = payload;

    const errors = [];
    if (!name) errors.push('Feed name is required.');
    if (!feed_description) errors.push('Feed description is required.');
    if (!ingredients || typeof ingredients !== 'object') errors.push('Ingredients must be provided.');

    if (errors.length) {
      this.throwHttpError(400, { success: false, errors });
    }
    return { name, feed_description, species_id, weight_cat_id, ingredients };
  }
}

module.exports = new FeedValidator();
