const express = require("express");
const { ClerkExpressRequireAuth } = require("@clerk/clerk-sdk-node");

class TeamRouter {
  constructor(controller) {
    this.controller = controller;
    this.router = express.Router();

    // All routes require authentication
    this.router.use(ClerkExpressRequireAuth());

    this.setupRoutes();
  }

  setupRoutes() {
    // BE001 Get All Teams
    this.router.get("/all", this.controller.getAllTeams.bind(this.controller));

    // BE002 Create Team
    this.router.post("/", this.controller.createTeam.bind(this.controller));

    // BE013 Delete Team by ID
    this.router.delete("/:id", this.controller.deleteTeam.bind(this.controller));

    // ✅ New: Create Team Association (BE003)
    this.router.post(
      "/associate",
      this.controller.createTeamAssociation.bind(this.controller)
    );

   //task GET /api/team/:teamAssociation or Get Team by ID
    this.router.get(
      "/:id",
      this.controller.getTeamByAssociation.bind(this.controller)
    );
  }

  getRouter() {
    return this.router;
  }
}

// Exporting router instance now. Configured in app.js
module.exports = TeamRouter;