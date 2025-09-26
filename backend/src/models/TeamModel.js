const db = require("../config/db");

class TeamModel {
  async getTeamsByClerkId(clerkId) {
    const [result] = await db.execute(
      `SELECT t.id, t.name, t.created_at, ta.role
       FROM team_association ta
       JOIN users u ON ta.user_id = u.id
       JOIN teams t ON ta.team_id = t.id
       WHERE u.clerk_id = ?`,
      [clerkId]
    );
    return result;
  }

  async getAssociation(teamId, clerkId) {
    const [rows] = await db.execute(
      `SELECT ta.role
       FROM team_association ta
       JOIN users u ON ta.user_id = u.id
       WHERE ta.team_id = ? AND u.clerk_id = ?`,
      [teamId, clerkId]
    );
    return rows; // [] if not in this team
  }

  //HArd delete through cascade delete in sql
  async deleteTeamById(teamId) {
    const [result] = await db.execute(
      `DELETE FROM teams WHERE id = ?`,
      [teamId]
    );
    return result.affectedRows; // 0 = none deleted, 1 = success
  }

  async isNameUnique(name) {
    const [rows] = await db.query(
      `SELECT id FROM teams WHERE name = ? LIMIT 1`,
      [name]
    );
    return rows.length > 0;
  }
  
  //Cretae team by name assuming name is unique
  async createTeam(name) {
    const [result] = await db.query(
      `INSERT INTO teams (name) VALUES (?)`,
      [name]
    );
    return result.insertId;
  }
}

module.exports = TeamModel;
