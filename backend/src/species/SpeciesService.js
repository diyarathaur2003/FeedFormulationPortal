class SpeciesService {
  constructor(repository) {
    this.repo = repository;
  }

  async create(data) {
    // Check for duplicate Common Name
    const dup = await this.repo.existsByCommonName(data.common_name);
    if (dup) {
      return { ok: false, status: 400, message: 'A species with this common name already exists' };
    }
    const id = await this.repo.insertSpecies(data);
    return { ok: true, data: { id, ...data } };
  }

  async delete(speciesId) {
    const out = await this.repo.deleteWithDependencies(speciesId);
    if (!out.success) return { ok: false, status: 404, message: out.error || 'Delete failed' };
    return { ok: true };
  }

  async permanentlyDelete(id) {
    const out = await this.repo.permanentlyDeleteFromRecycleBin(id);
    if (!out.success) {
      return { ok: false, status: out.code || 500, message: out.message || 'Permanent delete failed' };
    }
    return { ok: true };
  }

  async restore(speciesId) {
    const out = await this.repo.restoreFromRecycleBin(speciesId);
    if (!out.success) return { ok: false, status: out.code || 500, message: out.message || 'Restore failed' };
    return { ok: true, data: out.data };
  }

  async list(q) {
    const out = await this.repo.list(q);
    return { ok: true, ...out };
  }

  async listDeleted(q) {
    const out = await this.repo.listDeleted(q);
    return { ok: true, ...out };
  }

  async listWithDietSpecs(q) {
    const out = await this.repo.listWithDietSpecs(q);
    return { ok: true, ...out };
  }

  async getById(id) {
    const row = await this.repo.findById(id);
    if (!row) return { ok: false, status: 404, message: 'Species not found' };
    return { ok: true, data: row };
  }

  async update(id, patch) {
    const res = await this.repo.updateDynamic(id, patch);
    if (res.affectedRows === 0) return { ok: false, status: 404, message: 'Species not found' };
    return { ok: true };
  }
}

module.exports = SpeciesService;
