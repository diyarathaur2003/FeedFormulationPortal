const BaseModel = require('./BaseModel');
const db = require('../config/db');

class CalModel extends BaseModel {
  constructor() {
    super('diet_specification');
  }

  async getDietSpecBySpeciesName(speciesName, weightCatId) {
    const [rows] = await db.query(
      `SELECT ds.* FROM diet_specification ds
       JOIN species s ON ds.species_id = s.id
       WHERE s.common_name = ? AND ds.weight_cat_id = ? LIMIT 1`,
      [speciesName, weightCatId]
    );
    return rows[0];
  }

  async getIngredientsBySpeciesName(speciesName, weightCatId) {
    const [columns] = await db.query(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_NAME = 'ingredients' AND COLUMN_NAME = 'Price'`
    );
    const hasPriceColumn = columns.length > 0;

    const query = hasPriceColumn
      ? `SELECT i.id, i.Name AS name, i.Price AS price, 
                i.\`Crude protein\` AS crude_protein, 
                i.\`Total lipid\` AS total_lipid, 
                i.\`Gross energy\` AS gross_energy, 
                i.\`Total phosphorus\` AS total_phosphorus,
                i.lcPUFA AS lcPUFA
         FROM ingredients i
         JOIN ingredient_specification s ON s.ingredients_id = i.id
         JOIN species sp ON s.species_id = sp.id
         WHERE sp.common_name = ? AND s.weight_cat_id = ?`
      : `SELECT i.id, i.Name AS name, 0.00 AS price, 
                i.\`Crude protein\` AS crude_protein, 
                i.\`Total lipid\` AS total_lipid, 
                i.\`Gross energy\` AS gross_energy, 
                i.\`Total phosphorus\` AS total_phosphorus,
                0.00 AS lcPUFA
         FROM ingredients i
         JOIN ingredient_specification s ON s.ingredients_id = i.id
         JOIN species sp ON s.species_id = sp.id
         WHERE sp.common_name = ? AND s.weight_cat_id = ?`;

    const [rows] = await db.query(query, [speciesName, weightCatId]);
    return rows;
  }

  async rawQuery(query, params) {
    console.log('Executing query:', query, 'with params:', params);
    const [rows] = await db.query(query, params);
    console.log('Query result:', rows);
    return [rows];
  }
}

module.exports = new CalModel();