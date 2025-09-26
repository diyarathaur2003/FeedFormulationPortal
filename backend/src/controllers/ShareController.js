const ShareModel = require("../models/ShareModel");

class ShareController {
  constructor(type) {
    this.model = new ShareModel(type);
  }

  async share(req, res) {
    const { id } = req.params;
    const { teamId } = req.body;
    try {
      await this.model.share(id, teamId);
      res.json({ success: true, message: `${this.model.type} shared!` });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }

  async getShared(req, res) {
    const { teamId } = req.query;
    try {
      const [rows] = await this.model.getShared(teamId);
      res.json(rows);
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }

  async unshare(req, res) {
    const { id } = req.params;
    const { teamId } = req.body;
    try {
      await this.model.unshare(id, teamId);
      res.json({ success: true, message: `${this.model.type} unshared!` });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = ShareController;
