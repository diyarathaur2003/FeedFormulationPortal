const express = require('express');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const { restoreFeed } = require('../controllers/RecycleController');
const router = express.Router();
const SpeciesController = require('../species/SpeciesController');

/**
 * FOR THE RECYCLE SPECIES ENDPOINT
 */
// GET /api/recycle/get/species
router.get('/get/species', ClerkExpressRequireAuth(), SpeciesController.getDeleted);
//  POST /api/recycle/restore/species/:id
router.post('/restore/species/:id', SpeciesController.restoreFromRecycleBin);
//  DELETE /api/recycle/delete/species/:id
router.delete('/delete/species/:id', ClerkExpressRequireAuth(),SpeciesController.permanentlyDeleteSpecies);

/**
 * FOR THE RECYCLE FEEDS ENDPOINT
 */
// POST /api/recycle/restore/feeds/:id
router.post('/restore/feeds/:id', ClerkExpressRequireAuth(), restoreFeed);


module.exports = router;
