const tagRepository = require('./TagRepository')

const TagController = {
  // POST /api/tags  { name }
  async create(req, res) {
    try {
      const { name } = req.body;
      const result = await tagRepository.createUnique(name);
      res
        .status(result.created ? 201 : 200)
        .json({ success: true, data: result });
    } catch (err) {
      console.error('[Tag] create error:', err);
      res
        .status(err.status || 500)
        .json({ success: false, message: err.message || 'Failed to create tag' });
    }
  },

  // GET /api/tags
  async list(req, res) {
    try {
      const rows = await tagRepository.listAll();
      res.status(200).json({ success: true, data: rows });
    } catch (err) {
      console.error('[Tag] list error:', err);
      res.status(500).json({ success: false, message: 'Failed to fetch tags' });
    }
  }
};

module.exports = TagController;
