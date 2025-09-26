// const BaseController = require("../controllers/BaseController");
// const SpeciesModel = require("../models/SpeciesModel");
// const pool = require("../config/db");
// // const logModel = require("../models/LogModel");
 
// class SpeciesController extends BaseController {
//   constructor() {
//     super(SpeciesModel);
//   }
 
//   // CREATE
//   async create(req, res) {
//     try {
//       const { common_name, scientific_name, source, general_info } = req.body;
 
//       if (!common_name || !scientific_name) {
//         return res.status(400).json({
//           success: false,
//           message: "Common name and scientific name are required fields",
//         });
//       }
 
//       // prevent duplicate common_name (adjust if you also want scientific_name unique)
//       const [existing] = await pool.query(
//         "SELECT id FROM species WHERE common_name = ?",
//         [common_name]
//       );
//       if (existing.length > 0) {
//         return res.status(400).json({
//           success: false,
//           message: "A species with this common name already exists",
//         });
//       }
 
//       const [result] = await pool.query(
//         "INSERT INTO species (common_name, scientific_name, source, general_info) VALUES (?, ?, ?, ?)",
//         [common_name, scientific_name, source || null, general_info || null]
//       );
 
//       /* Optional logging
//       await logModel.insertLog(
//         req.auth?.userId,
//         'species',
//         `Added new species: ${common_name} (${scientific_name})`,
//         req.headers['x-forwarded-for'] || req.ip
//       );
//       */
 
//       return res.status(201).json({
//         success: true,
//         message: "Species created successfully",
//         data: {
//           id: result.insertId,
//           common_name,
//           scientific_name,
//           source: source || null,
//           general_info: general_info || null,
//         },
//       });
//     } catch (error) {
//       console.error("Error creating species:", error);
//       return res.status(500).json({
//         success: false,
//         message: "Error creating species",
//         error: error.message,
//       });
//     }
//   }
 
//   // DELETE (kept using model helper if you have cascading there)
//   async delete(req, res) {
//     const speciesId = parseInt(req.params.id, 10);
//     if (isNaN(speciesId)) {
//       return res
//         .status(400)
//         .json({ success: false, error: "Invalid species ID format" });
//     }
 
//     try {
//       const result = await this.model.deleteSpeciesWithDependencies(speciesId);
 
//       if (result.success) {
//         /* Optional logging
//         await logModel.insertLog(
//           req.auth?.userId,
//           'species',
//           `Deleted species: ${speciesId}`,
//           req.headers['x-forwarded-for'] || req.ip
//         );
//         */
//         return res.status(200).json({
//           success: true,
//           message: "Species and all associated feeds have been successfully deleted",
//         });
//       } else {
//         return res.status(404).json({ success: false, error: result.error });
//       }
//     } catch (err) {
//       console.error("Error deleting species:", err);
//       return res.status(500).json({
//         success: false,
//         error: "An unexpected error occurred while deleting the species",
//       });
//     }
//   }

//    // POST /api/recycle/restore/species/:id
//   async restoreFromRecycleBin(req, res) {
//     try {
//       const speciesId = parseInt(req.params.id, 10);
//       if (!Number.isInteger(speciesId) || speciesId <= 0) {
//         return res.status(400).json({ success: false, message: "Invalid species id" });
//       }

//       const cnn = await pool.getConnection();
//       try {
//         await cnn.beginTransaction();

//         // Find Species in Bin
//         const [trashRows] = await cnn.query(
//           `SELECT id, common_name, scientific_name, source, general_info, images
//              FROM softDelete_species
//             WHERE id = ?`,
//           [speciesId]
//         );
//         if (trashRows.length === 0) {
//           await cnn.rollback();
//           return res.status(404).json({ success: false, message: "Species not found in recycle bin" });
//         }
//         const row = trashRows[0];

//         // Ensure ID isn't in live table as well
//         const [live] = await cnn.query(`SELECT id FROM species WHERE id = ?`, [speciesId]);
//         if (live.length) {
//           await cnn.rollback();
//           return res.status(409).json({ success: false, message: "A species with this id already exists" });
//         }

//         // Move back to live table
//         await cnn.query(
//           `INSERT INTO species (id, common_name, scientific_name, source, general_info, images)
//            VALUES (?, ?, ?, ?, ?, ?)`,
//           [row.id, row.common_name, row.scientific_name, row.source, row.general_info, row.images]
//         );

//         // remove species from recycle bin
//         await cnn.query(`DELETE FROM softDelete_species WHERE id = ?`, [speciesId]);

//         await cnn.commit();

//       	/* Optional Logging
//         try {
//           await logModel.insertLog(
//             req.auth?.userId || null,
//             "species",
//             `Restored species: ${row.common_name} (${row.scientific_name}) [id=${speciesId}]`,
//             req.headers["x-forwarded-for"] || req.ip
//           );
//         } catch (e) {
//           console.warn("[Species restore] log insert failed:", e.message);
//         }
// 		*/
      
//         return res.status(200).json({ success: true, message: "Species restored", data: row });
//       } catch (err) {
//         await cnn.rollback();
//         console.error("[Species restore] tx error:", err);
//         return res.status(500).json({ success: false, message: "Internal server error" });
//       } finally {
//         cnn.release();
//       }
//     } catch (outer) {
//       console.error("[Species restore] error:", outer);
//       return res.status(500).json({ success: false, message: "Internal server error" });
//     }
//   }
 
//   // LIST (search + pagination + safe sorting) — matches schema
//   async getAll(req, res) {
//     try {
//       const page =
//         Number.isInteger(+req.query.page) && +req.query.page > 0
//           ? parseInt(req.query.page, 10)
//           : 1;
//       const itemsPerPage = 50;
//       const offset = (page - 1) * itemsPerPage;
 
//       const { search = "", sortBy = "id", sortOrder = "ASC" } = req.query;
 
//       // only columns that exist in your `species` table
//       const ALLOWED_SORT = new Set(["id", "common_name", "scientific_name", "source"]);
//       const sortBySafe = ALLOWED_SORT.has(sortBy) ? sortBy : "id";
//       const sortOrderSafe =
//         String(sortOrder).toUpperCase() === "DESC" ? "DESC" : "ASC";
 
//       const conditions = [];
//       const values = [];
 
//       if (search.trim()) {
//         conditions.push("(common_name LIKE ? OR scientific_name LIKE ?)");
//         values.push(`%${search}%`, `%${search}%`);
//       }
 
//       const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
 
//       const listSql = `
//         SELECT id, common_name, scientific_name, source, general_info
//         FROM species
//         ${whereClause}
//         ORDER BY ${sortBySafe} ${sortOrderSafe}
//         LIMIT ? OFFSET ?
//       `;
//       const countSql = `SELECT COUNT(*) AS total FROM species ${whereClause}`;
 
//       const [rows] = await pool.query(listSql, [...values, itemsPerPage, offset]);
//       const [counts] = await pool.query(countSql, values);
 
//       return res.status(200).json({
//         success: true,
//         data: rows,
//         totalItems: counts[0]?.total || 0,
//         itemsPerPage,
//         currentPage: page,
//       });
//     } catch (error) {
//       console.error("Error in getAll species:", error);
//       return res
//         .status(500)
//         .json({ success: false, message: "Failed to fetch species data" });
//     }
//   }
 
//   // GET BY ID
//   async getById(req, res) {
//     try {
//       const speciesId = parseInt(req.params.id, 10);
//       if (isNaN(speciesId)) {
//         return res
//           .status(400)
//           .json({ success: false, error: "Invalid species ID format" });
//       }
 
//       const species = await this.model.findById(speciesId);
//       if (!species) {
//         return res.status(404).json({ success: false, error: "Species not found" });
//       }
 
//       return res.status(200).json({ success: true, data: species });
//     } catch (error) {
//       console.error("Error in getById:", error);
//       return res
//         .status(500)
//         .json({ success: false, error: error.message });
//     }
//   }
 
//   // LIST with diet specs + weight category (safe sorting)
//   async getAllWithDietSpecs(req, res) {
//     try {
//       const page =
//         Number.isInteger(+req.query.page) && +req.query.page > 0
//           ? parseInt(req.query.page, 10)
//           : 1;
//       const itemsPerPage = 50;
//       const offset = (page - 1) * itemsPerPage;
 
//       const { search = "", sortBy = "s.id", sortOrder = "ASC" } = req.query;
 
//       const ALLOWED_SORT = new Set([
//         "s.id",
//         "s.common_name",
//         "s.scientific_name",
//         "wc.category_name",
//       ]);
//       const sortBySafe = ALLOWED_SORT.has(sortBy) ? sortBy : "s.id";
//       const sortOrderSafe =
//         String(sortOrder).toUpperCase() === "DESC" ? "DESC" : "ASC";
 
//       const conditions = [];
//       const values = [];
 
//       if (search.trim()) {
//         conditions.push("(s.common_name LIKE ? OR s.scientific_name LIKE ?)");
//         values.push(`%${search}%`, `%${search}%`);
//       }
 
//       const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
 
//       const query = `
//         SELECT 
//           s.id AS species_id,
//           s.common_name,
//           s.scientific_name,
//           s.source,
//           s.general_info,
//           wc.id AS weight_cat_id,
//           wc.category_name,
//           ds.protein_min,
//           ds.protein_max,
//           ds.lipid_min,
//           ds.lipid_max,
//           ds.gross_energy_min,
//           ds.gross_energy_max,
//           ds.phosphorus_min,
//           ds.phosphorus_max,
//           ds.lcPUFA_min,
//           ds.lcPUFA_max
//         FROM species s
//         LEFT JOIN diet_specification ds ON s.id = ds.species_id
//         LEFT JOIN weight_category wc ON ds.weight_cat_id = wc.id
//         ${whereClause}
//         ORDER BY ${sortBySafe} ${sortOrderSafe}
//         LIMIT ? OFFSET ?
//       `;
 
//       const [rows] = await pool.query(query, [...values, itemsPerPage, offset]);
 
//       const [countRows] = await pool.query(
//         `SELECT COUNT(*) AS total FROM species s ${whereClause}`,
//         values
//       );
 
//       return res.status(200).json({
//         success: true,
//         data: rows,
//         totalItems: countRows[0]?.total || 0,
//         itemsPerPage,
//         currentPage: page,
//       });
//     } catch (error) {
//       console.error("Error fetching species with diet specs:", error);
//       return res.status(500).json({
//         success: false,
//         message: "Failed to fetch species with diet specifications",
//       });
//     }
//   }
 
//   // UPDATE (only updates columns that exist in `species`)
//   async update(req, res) {
//     try {
//       const speciesId = parseInt(req.params.id, 10);
//       if (isNaN(speciesId)) {
//         return res
//           .status(400)
//           .json({ success: false, error: "Invalid species ID format" });
//       }
 
//       const { common_name, scientific_name, source, general_info } = req.body;
 
//       // build dynamic SET only for provided fields
//       const fields = [];
//       const values = [];
//       if (common_name !== undefined) {
//         fields.push("common_name = ?");
//         values.push(common_name);
//       }
//       if (scientific_name !== undefined) {
//         fields.push("scientific_name = ?");
//         values.push(scientific_name);
//       }
//       if (source !== undefined) {
//         fields.push("source = ?");
//         values.push(source);
//       }
//       if (general_info !== undefined) {
//         fields.push("general_info = ?");
//         values.push(general_info);
//       }
 
//       if (fields.length === 0) {
//         return res
//           .status(400)
//           .json({ success: false, error: "No updatable fields provided" });
//       }
 
//       values.push(speciesId);
 
//       const [result] = await pool.query(
//         `UPDATE species SET ${fields.join(", ")} WHERE id = ?`,
//         values
//       );
 
//       if (result.affectedRows === 0) {
//         return res.status(404).json({ success: false, error: "Species not found" });
//       }
 
//       return res.status(200).json({
//         success: true,
//         message: "Species updated successfully",
//       });
//     } catch (error) {
//       console.error("Update error:", error.message);
//       return res.status(500).json({ success: false, error: error.message });
//     }
//   }
// }
 
// module.exports = new SpeciesController();
