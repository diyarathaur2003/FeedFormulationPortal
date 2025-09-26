// const TagModel = require('../models/TagModel');
// const pool = require('../config/db');

// class TagController {
//   async create(req, res) {
//     try {
//       const { name } = req.body;
//       const result = await TagModel.createUnique(name);
//       res.status(result.created ? 201 : 200).json({ success: true, data: result });
//     } catch (err) {
//       const status = err.status || 500;
//       res.status(status).json({ success: false, message: err.message || 'Failed to create tag' });
//     }
//   }

//   async list(req, res) {
//     try {
//       const [rows] = await pool.query('SELECT id, name FROM tags ORDER BY name ASC');
//       res.status(200).json({ success: true, data: rows });
//     } catch (err) {
//       res.status(500).json({ success: false, message: 'Failed to fetch tags' });
//     }
//   }
// }

// module.exports = new TagController();


