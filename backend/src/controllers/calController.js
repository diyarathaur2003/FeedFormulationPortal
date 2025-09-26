
// // Previous code - working 
const BaseController = require('./BaseController');
const calModel = require('../models/calModel');
const Solver = require('javascript-lp-solver');

class CalController extends BaseController {
  constructor() {
    super(calModel);
  }

  async solveFeed(req, res) {
    try {
      const { speciesId = 1, weightCatId = 1, ingredientIds } = req.body;
      console.log('Request Body:', req.body); // Debug input

      // Check if Price column exists
      const [columns] = await calModel.rawQuery(
        `SELECT COLUMN_NAME
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_NAME = 'ingredients' AND COLUMN_NAME = 'Price'`
      );
      const hasPriceColumn = columns.length > 0;

      // Fetch all ingredients 
      const [allIngredientRows] = await calModel.rawQuery(
        `SELECT i.id, i.Name AS name, i.Price AS price, 
                i.\`Crude protein\` AS crude_protein, 
                i.\`Total lipid\` AS total_lipid, 
                i.\`Gross energy\` AS gross_energy, 
                i.\`Total phosphorus\` AS total_phosphorus,
                i.lcPUFA AS lcPUFA
         FROM ingredients i`
      );

      // Filter by ingredientIds
      const filteredIngredients = ingredientIds && ingredientIds.length
        ? allIngredientRows.filter((ing) => ingredientIds.map(Number).includes(Number(ing.id)))
        : allIngredientRows;

      console.log('Filtered Ingredients:', filteredIngredients);

      if (!filteredIngredients.length) {
        return res.status(400).json({ message: "No valid ingredients selected" });
      }

      // Fetch diet specification
      const [dietSpecRows] = await calModel.rawQuery(
        `SELECT * FROM diet_specification WHERE species_id = ? AND weight_cat_id = ? LIMIT 1`,
        [speciesId, weightCatId]
      );

      if (!dietSpecRows.length) {
        return res.status(404).json({ message: "Diet specification not found" });
      }
      const dietSpec = dietSpecRows[0];

      // Fetch ingredient specifications for reference (if any)
      const [specRows] = await calModel.rawQuery(
        `SELECT ingredients_id, min_value, max_value
         FROM ingredient_specification
         WHERE species_id = ? AND weight_cat_id = ?`,
        [speciesId, weightCatId]
      );

      // Build LP model
      const model = {
        optimize: "cost",
        opType: "min",
        constraints: {
          crude_protein: { min: Number(dietSpec.protein_min) },
          total_lipid: { min: Number(dietSpec.lipid_min) },
          gross_energy: { min: Number(dietSpec.gross_energy_min) },
          total_phosphorus: { min: Number(dietSpec.phosphorus_min) },
          lcPUFA: { min: Number(dietSpec.lcPUFA_min) || 0 },
          total: { max: 1 }, // Allow flexibility up to 100%
        },
        variables: {},
      };

      // Add ingredient variables with optional max_value as a soft limit
      filteredIngredients.forEach((ing) => {
        const spec = specRows.find((s) => Number(s.ingredients_id) === Number(ing.id));
        model.variables[ing.name] = {
          cost: Number(ing.price) || 0.00,
          crude_protein: Number(ing.crude_protein),
          total_lipid: Number(ing.total_lipid),
          gross_energy: Number(ing.gross_energy),
          total_phosphorus: Number(ing.total_phosphorus),
          lcPUFA: Number(ing.lcPUFA) || 0,
          total: 1,
          [ing.name]: 1,
        };

        if (spec && Number(spec.max_value) < 100) {
          model.variables[ing.name][ing.name + '_max'] = Number(spec.max_value) / 100;
        }
      });

      console.log('LP Model:', JSON.stringify(model, null, 2)); // Debug LP model

      // Solve LP
      const result = Solver.Solve(model);

      if (!result.feasible) {
        console.log('LP Result:', result); // Debug LP result
        // Analyze unmet constraints
        const unmetConstraints = Object.entries(model.constraints)
          .filter(([key, value]) => key !== 'total' && result[key] < value.min)
          .map(([key]) => key);
        const missingIngredients = ingredientIds.filter(id => !filteredIngredients.some(ing => Number(ing.id) === Number(id)));
        return res.status(400).json({
          message: "No feasible feed formulation found",
          constraints: model.constraints,
          variables: model.variables,
          suggestion: unmetConstraints.length
            ? `The selected ingredients cannot meet the following requirements: ${unmetConstraints.join(', ')}. Try adding ingredients with higher ${unmetConstraints.join(' or ')} content.`
            : missingIngredients.length
              ? `Some requested ingredients (IDs: ${missingIngredients.join(', ')}) are not available for this species and weight category. Consider selecting from available options.`
              : "The selected ingredients cannot form a valid formulation. Consider adding more ingredients.",
        });
      }

      // Normalize fractions to sum to 1 if they exceed due to soft limits
      let totalFraction = Object.values(result).reduce((sum, val) => sum + (val || 0), 0);
      const normalizedIngredients = {};
      for (const [name, value] of Object.entries(result)) {
        if (model.variables[name]) {
          normalizedIngredients[name] = value / totalFraction || 0;
        }
      }

      // Map results
      // const ingredients = filteredIngredients.map((ing) => ({
      //   id: ing.id,
      //   name: ing.name,
      //   fraction_of_feed: normalizedIngredients[ing.name] || 0,
      //   kg_in_batch: (normalizedIngredients[ing.name] || 0) * 1000,
      //   cost_contrib: (normalizedIngredients[ing.name] || 0) * (Number(ing.price) || 0.00),
      // }));
      const ingredients = filteredIngredients.map((ing) => ({
        id: ing.id,
        name: ing.name,
        fraction_of_feed: normalizedIngredients[ing.name] || 0,
        kg_in_batch: (normalizedIngredients[ing.name] || 0) * 1000,
        cost_contrib: ((normalizedIngredients[ing.name] || 0) * 100) * (Number(ing.price) || 0.00),
      }));

      const nutrients = {
        Protein: {
          min: Number(dietSpec.protein_min),
          achieved: ingredients.reduce((sum, i, idx) => sum + i.fraction_of_feed * Number(filteredIngredients[idx].crude_protein), 0),
        },
        Lipid: {
          min: Number(dietSpec.lipid_min),
          achieved: ingredients.reduce((sum, i, idx) => sum + i.fraction_of_feed * Number(filteredIngredients[idx].total_lipid), 0),
        },
        Energy: {
          min: Number(dietSpec.gross_energy_min),
          achieved: ingredients.reduce((sum, i, idx) => sum + i.fraction_of_feed * Number(filteredIngredients[idx].gross_energy), 0),
        },
        Phosphorus: {
          min: Number(dietSpec.phosphorus_min),
          achieved: ingredients.reduce((sum, i, idx) => sum + i.fraction_of_feed * Number(filteredIngredients[idx].total_phosphorus), 0),
        },
        lcPUFA: {
          min: Number(dietSpec.lcPUFA_min) || 0,
          achieved: ingredients.reduce((sum, i, idx) => sum + i.fraction_of_feed * (Number(filteredIngredients[idx].lcPUFA) || 0), 0),
        },
      };

      const total_batch_cost = ingredients.reduce((sum, i) => sum + i.cost_contrib, 0);

      return res.json({
        ingredients,
        nutrients,
        total_batch_cost,
        priceUsed: hasPriceColumn ? 'Actual prices from database' : 'Default price (0.00)',
      });

    } catch (err) {
      console.error('[CalController] Error in solveFeed:', err);
      return res.status(500).json({ message: "Feed calculation failed", error: err.message });
    }
  }
}

module.exports = new CalController();