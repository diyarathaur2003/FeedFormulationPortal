class FeedMapper {
  /**
   * Group flat joined rows into feed objects with ingredients[].
   * Display  "N/A" for missing species/weight.
   */
  groupFeedsRows(rows = []) {
    const feedsById = {};

    for (const row of rows) {
      const feedId = row.feed_id;

      const speciesDisplay = (!row.species_name && !row.weight_category_name)
        ? 'N/A'
        : `${row.species_name || ''}${(row.species_name && row.weight_category_name) ? ' - ' : ''}${row.weight_category_name || ''}`;

      if (!feedsById[feedId]) {
        feedsById[feedId] = {
          feed_id: row.feed_id,
          feed_name: row.feed_name,
          feed_description: row.feed_description,
          species: speciesDisplay,
          created_at: row.created_at,
          created_by: row.created_by,
          ingredients: []
        };
      }

      feedsById[feedId].ingredients.push({
        ingredient_id: row.ingredient_id,
        ingredient_name: row.ingredient_name,
        percentage: row.percentage
      });
    }

    return Object.values(feedsById);
  }
}

module.exports = new FeedMapper();
