// Not using DI in the constructor here -> userModel NOT a dependency OF this Controller
const UserModel = require("../models/UserModel");
const userModel = new UserModel();
const db = require("../config/db");

class TeamController {
  constructor(teamModel) {
    this.teamModel = teamModel;
  }

  async getAllTeams(req, res) {
    const clerkId = req.auth?.userId;

    if (!clerkId) {
      return res.status(401).json({
        success: false,
        message: "You must be logged in to view teams",
      });
    }

    try {
      const teams = await this.teamModel.getTeamsByClerkId(clerkId);
      res.json({ success: true, data: teams });
    } catch (err) {
      console.error("Error in getAllTeams:", err);
      res.status(500).json({
        success: false,
        message: "Something went wrong while fetching teams",
      });
    }
  }

  async createTeam(req, res) {
    const clerkId = req.auth.userId;
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Team name is required" });
    }

    if (await this.teamModel.isNameUnique(name.trim())) {
      return res
        .status(409)
        .json({ success: false, message: "Team name already exists" });
    }

    try {
      const teamId = await this.teamModel.createTeam(name.trim());

      // Link creator as Owner
      const user = await userModel.findByClerkID(clerkId);
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      await db.query(
        `INSERT INTO team_association (team_id, user_id, role)
         VALUES (?, ?, 'Owner')`,
        [teamId, user.id]
      );

      return res.status(201).json({
        success: true,
        teamId,
        message: "Team created successfully",
      });
    } catch (error) {
      console.error("[Team] createTeam error:", error);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  }

  async deleteTeam(req, res) {
    const clerkId = req.auth.userId;
    const teamId = parseInt(req.params.id, 10);

    if (isNaN(teamId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid team ID" });
    }

    try {
      const user = await userModel.findByClerkID(clerkId);
      const isAdmin = user?.role === "Admin";

      let isOwner = false;
      if (!isAdmin) {
        const assoc = await this.teamModel.getAssociation(teamId, clerkId);
        isOwner = assoc.length > 0 && assoc[0].role === "Owner";
      }

      if (!isAdmin && !isOwner) {
        return res.status(403).json({
          success: false,
          message: "Only Admins or team Owners can delete a team",
        });
      }

      const deleted = await this.teamModel.deleteTeamById(teamId);
      if (!deleted) {
        return res
          .status(404)
          .json({ success: false, message: "Team not found" });
      }

      return res
        .status(200)
        .json({ success: true, message: "Team deleted permanently" });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Server error" });
    }
  }

  async createTeamAssociation(req, res) {
    const { teamId, userId } = req.body;

    if (!teamId || !userId) {
      return res.status(400).json({
        success: false,
        message: "Both teamId and userId are required.",
      });
    }

    try {
      const result = await this.teamModel.associateUserWithTeam(teamId, userId);
      res.status(201).json({ success: true, data: result });
    } catch (err) {
      console.error("Error in createTeamAssociation:", err);
      res.status(500).json({
        success: false,
        message: "Failed to associate user with team.",
      });
    }
  }




  async getTeamByAssociation(req, res) {
    const clerkId = req.auth.userId;
    const teamId = parseInt(req.params.id, 10);

    if (isNaN(teamId)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid team ID" 
      });
    }

    try {
      // Check if user has access to this team
      const association = await this.teamModel.getAssociation(teamId, clerkId);
      
      if (association.length === 0) {
        return res.status(403).json({
          success: false,
          message: "You don't have access to this team"
        });
      }

      // Get all users associated with this team
      const [userRows] = await db.execute(
        `SELECT u.id, u.clerk_id, u.email, u.first_name, u.last_name, ta.role
         FROM team_association ta
         JOIN users u ON ta.user_id = u.id
         WHERE ta.team_id = ?
         ORDER BY ta.role ASC, u.first_name ASC`,
        [teamId]
      );

      if (userRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "No users found for this team"
        });
      }


      return res.status(200).json({
        success: true,
        data: {
          teamId: teamId,
          userRole: association[0].role,
          users: userRows
        }
      });

    } catch (error) {
      console.error("Error in getTeamById:", error);
      return res.status(500).json({
        success: false,
        message: "Server error"
      });
    }
  }
}

module.exports = TeamController;
