const db = require("../config/db");

class ShareModel {
  constructor(type) {
    this.type = type;
    this.table = `${type}_shares`; // e.g. feed_shares
    this.joinTable = type === "feed" ? "feeds"
                    : type === "ingredient" ? "ingredients"
                    : "species";
  }

  share(itemId, teamId) {
    return db.query(
      `INSERT INTO ${this.table} (${this.type}_id, team_id) VALUES (?, ?)`,
      [itemId, teamId]
    );
  }

  getShared(teamId) {
    return db.query(
      `SELECT i.* 
       FROM ${this.joinTable} i
       JOIN ${this.table} s ON i.id = s.${this.type}_id
       WHERE s.team_id = ?`,
      [teamId]
    );
  }

  unshare(itemId, teamId) {
    return db.query(
      `DELETE FROM ${this.table} WHERE ${this.type}_id = ? AND team_id = ?`,
      [itemId, teamId]
    );
  }
}

module.exports = ShareModel;
