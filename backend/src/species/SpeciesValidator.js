//Used to validate attributes in the controller layer
class SpeciesValidator {
  static validateId(id) {
    const n = Number.parseInt(id, 10);
    if (!Number.isInteger(n) || n <= 0) return 'Invalid species ID format';
    return null;
  }

  static validateCreate(body) {
    const errors = [];
    if (!body?.common_name) errors.push('common_name is required');
    if (!body?.scientific_name) errors.push('scientific_name is required');
    return errors;
  }

  static pickUpdatable(body) {
    const allowed = ['common_name', 'scientific_name', 'source', 'general_info'];
    return Object.fromEntries(
      Object.entries(body).filter(([k, v]) => allowed.includes(k) && v !== undefined)
    );
  }
}

module.exports = SpeciesValidator;
