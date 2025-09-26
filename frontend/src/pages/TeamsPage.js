import React, { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { useAuth } from "@clerk/clerk-react";
import { createTeam, deleteTeam, fetchAllTeams } from "../services/teamService";


const TeamsPage = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);

  const [visible, setVisible] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [creating, setCreating] = useState(false);

  const [owners] = useState([
    { id: 1, name: "Member" },
    { id: 2, name: "Owner" }
  ]); 
  const [selectedOwner, setSelectedOwner] = useState(null);


  const { getToken } = useAuth();


  // Load teams
  const loadTeams = async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const data = await fetchAllTeams(token);
      setTeams(data);
    } catch (err) {
      console.error("Failed to fetch teams:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  // Create team
  const handleCreateTeam = async () => {
    if (!teamName.trim()) return;
    setCreating(true);
    try {
      const token = await getToken();
      await createTeam(teamName, token);
      setVisible(false);
      setTeamName("");
      await loadTeams();
    } catch (err) {
      console.error("Failed to create team:", err);
    } finally {
      setCreating(false);
    }
  };

  // Delete team
  const handleDeleteTeam = async (teamId) => {
    try {
      const token = await getToken();
      await deleteTeam(teamId, token);
      await loadTeams();
    } catch (err) {
      console.error("Failed to delete team:", err);
    }
  };

  const actionTemplate = (rowData) => (
    <Button
      icon="pi pi-trash"
      className="p-button-danger p-button-rounded p-button-sm"
      onClick={() => handleDeleteTeam(rowData.id)}
    />
  );

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Teams</h2>

      <Button
        label="Add Team"
        icon="pi pi-plus"
        className="p-button-success mb-4"
        onClick={() => setVisible(true)}
      />

      <DataTable
        value={teams}
        loading={loading}
        responsiveLayout="scroll"
        emptyMessage="No teams found"
      >
        <Column field="id" header="ID" />
        <Column field="name" header="Team Name" />
        <Column field="created_at" header="Created At" />
        <Column body={actionTemplate} header="Actions" />
      </DataTable>

      {/* Create Team Popup */}
      <Dialog
        header="Create Team"
        visible={visible}
        style={{ width: "40rem"}}
        modal
        onHide={() => setVisible(false)}
      >
        <div className="flex flex-col gap-4">
          <InputText
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Enter team name"
            className="w-full"
          />
            
           {/* Dropdown for group owner */}
          <Dropdown
            value={selectedOwner}
            options={owners}
            onChange={(e) => setSelectedOwner(e.value)}
            optionLabel="name"
            placeholder="Select group owner"
            className="w-full"
          />
              
          <Button
            label={creating ? "Creating..." : "Create"}
            icon="pi pi-check"
            className="p-button-primary"
            style={{ minWidth: "140px" }}
            onClick={handleCreateTeam}
            loading={creating}
            disabled={!teamName.trim()}
          />
        </div>
      </Dialog>
    </div>
  );
};

export default TeamsPage;
