const BaseController = require('../controllers/BaseController');
const SpeciesRepository = require('./SpeciesRepository');
const SpeciesService = require('./SpeciesService');
const SpeciesValidator = require('./SpeciesValidator');

class SpeciesController extends BaseController {
  constructor() {
    super();
    const repo = new SpeciesRepository();
    this.service = new SpeciesService(repo);

    //Explicit binding in the controller instead of router
    this.create = this.create.bind(this);
    this.delete = this.delete.bind(this);
    this.restoreFromRecycleBin = this.restoreFromRecycleBin.bind(this);
    this.getAll = this.getAll.bind(this);
    this.getAllWithDietSpecs = this.getAllWithDietSpecs.bind(this);
    this.getById = this.getById.bind(this);
    this.update = this.update.bind(this);
    this.getDeleted = this.getDeleted.bind(this);
    this.permanentlyDeleteSpecies = this.permanentlyDeleteSpecies.bind(this);
  }

  // POST /species
  async create(req, res) {
    try {
      const errors = SpeciesValidator.validateCreate(req.body);
      if (errors.length) {
        return res.status(400).json({ success: false, message: errors.join(', ') });
      }

      // Use files from Multer
      const images = Array.isArray(req.files) ? req.files.map(f => f.filename) : undefined;
      const payload = { ...req.body, images };

      const out = await this.service.create(payload);
      if (!out.ok) {
        return res.status(out.status).json({ success: false, message: out.message });
      }

      return res.status(201).json({
        success: true,
        message: 'Species created successfully',
        data: out.data,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Error creating species', error: error.message });
    }
  }

  // DELETE /species/:id
  async delete(req, res) {
    const idErr = SpeciesValidator.validateId(req.params.id);
    if (idErr) return res.status(400).json({ success: false, error: idErr });

    try {
      const out = await this.service.delete(parseInt(req.params.id, 10));
      if (!out.ok) {
        return res.status(out.status).json({ success: false, error: out.message });
      }
      return res.status(200).json({
        success: true,
        message: 'Species and all associated feeds have been successfully deleted',
      });
    } catch {
      return res.status(500).json({ success: false, error: 'An unexpected error occurred while deleting the species' });
    }
  }

  // GET /recycle/get/species  (BE019)
  async getDeleted(req, res) {
    try {
      const page = Number.isInteger(+req.query.page) && +req.query.page > 0
        ? parseInt(req.query.page, 10)
        : 1;

      const { search = '', sortBy = 'deleted_at', sortOrder = 'DESC' } = req.query;

      const out = await this.service.listDeleted({
        page,
        itemsPerPage: 50,
        search,
        sortBy,
        sortOrder
      });

      return res.status(200).json({
        success: true,
        data: out.rows,
        totalItems: out.total,
        itemsPerPage: out.itemsPerPage,
        currentPage: out.currentPage,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Failed to fetch deleted species' });
    }
  }

  // DELETE /recycle/delete/species/:id  (BE017)
  async permanentlyDeleteSpecies(req, res) {
    const idErr = SpeciesValidator.validateId(req.params.id);
    if (idErr) return res.status(400).json({ success: false, message: idErr });

    try {
      const out = await this.service.permanentlyDelete(parseInt(req.params.id, 10));
      if (!out.ok) {
        return res.status(out.status).json({ success: false, message: out.message });
      }
      return res.status(200).json({ success: true, message: `Permanently deleted species ${req.params.id}` });
    } catch (e) {
      return res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }


  // POST /species/recycle/:id/restore
  async restoreFromRecycleBin(req, res) {
    const idErr = SpeciesValidator.validateId(req.params.id);
    if (idErr) return res.status(400).json({ success: false, message: idErr });

    try {
      const out = await this.service.restore(parseInt(req.params.id, 10));
      if (!out.ok) {
        return res.status(out.status).json({ success: false, message: out.message });
      }
      return res.status(200).json({ success: true, message: 'Species restored', data: out.data });
    } catch {
      return res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }

  // GET /species
  async getAll(req, res) {
    try {
      const page = Number.isInteger(+req.query.page) && +req.query.page > 0 ? parseInt(req.query.page, 10) : 1;
      const { search = '', sortBy = 'id', sortOrder = 'ASC' } = req.query;

      const out = await this.service.list({ page, itemsPerPage: 50, search, sortBy, sortOrder });

      return res.status(200).json({
        success: true,
        data: out.rows,
        totalItems: out.total,
        itemsPerPage: out.itemsPerPage,
        currentPage: out.currentPage,
      });
    } catch {
      return res.status(500).json({ success: false, message: 'Failed to fetch species data' });
    }
  }

  // GET /species/with-diet-specs
  async getAllWithDietSpecs(req, res) {
    try {
      const page = Number.isInteger(+req.query.page) && +req.query.page > 0 ? parseInt(req.query.page, 10) : 1;
      const { search = '', sortBy = 's.id', sortOrder = 'ASC' } = req.query;

      const out = await this.service.listWithDietSpecs({ page, itemsPerPage: 50, search, sortBy, sortOrder });

      return res.status(200).json({
        success: true,
        data: out.rows,
        totalItems: out.total,
        itemsPerPage: out.itemsPerPage,
        currentPage: out.currentPage,
      });
    } catch {
      return res.status(500).json({ success: false, message: 'Failed to fetch species with diet specifications' });
    }
  }

  // GET /species/:id
  async getById(req, res) {
    const idErr = SpeciesValidator.validateId(req.params.id);
    if (idErr) return res.status(400).json({ success: false, error: idErr });

    try {
      const out = await this.service.getById(parseInt(req.params.id, 10));
      if (!out.ok) {
        return res.status(out.status).json({ success: false, error: out.message });
      }
      return res.status(200).json({ success: true, data: out.data });
    } catch (e) {
      return res.status(500).json({ success: false, error: e.message });
    }
  }

  // PATCH /species/:id
  async update(req, res) {
    const idErr = SpeciesValidator.validateId(req.params.id);
    if (idErr) return res.status(400).json({ success: false, error: idErr });

    const patch = SpeciesValidator.pickUpdatable(req.body);
    if (!Object.keys(patch).length) {
      return res.status(400).json({ success: false, error: 'No updatable fields provided' });
    }

    try {
      const out = await this.service.update(parseInt(req.params.id, 10), patch);
      if (!out.ok) {
        return res.status(out.status).json({ success: false, error: out.message });
      }
      return res.status(200).json({ success: true, message: 'Species updated successfully' });
    } catch (e) {
      return res.status(500).json({ success: false, error: e.message });
    }
  }
}

module.exports = new SpeciesController();
