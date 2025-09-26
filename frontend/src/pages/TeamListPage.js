import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Menu } from 'primereact/menu';
import { Toast } from 'primereact/toast';
import { Message } from 'primereact/message';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Dialog } from 'primereact/dialog';
import { useAuth } from '@clerk/clerk-react';

import { fetchAllTeams, createTeam, deleteTeam } from '../services/teamService';

const TeamListPage = () => {
  const [teams, setTeams] = useState([]);
  const [selectedTeams, setSelectedTeams] = useState([]);
  const [showTip, setShowTip] = useState(true);
  const [loading, setLoading] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const [displayAddDialog, setDisplayAddDialog] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');

  const { getToken } = useAuth();
  const toast = useRef(null);
  const moreMenu = useRef(null);

  const loadTeams = useCallback(async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const data = await fetchAllTeams(token);
      setTeams(data);
    } catch (error) {
      console.error('Failed to load teams:', error);
      toast.current?.show({ severity: 'error', summary: 'Error', detail: error.message || 'Failed to fetch teams.' });
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const handleCreateTeam = async () => {
    const name = newTeamName.trim();
    if (!name) {
      toast.current?.show({ severity: 'warn', summary: 'Team name required', detail: 'Please enter a team name.' });
      return;
    }
    try {
      const token = await getToken();
      await createTeam(name, token);
      toast.current?.show({ severity: 'success', summary: 'Created', detail: `"${name}" created.` });
      setDisplayAddDialog(false);
      setNewTeamName('');
      loadTeams();
    } catch (err) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: err.message || 'Failed to create team.' });
    }
  };

  const confirmDelete = () => {
    if (selectedTeams.length === 0) return;
    confirmDialog({
      message: `Are you sure you want to delete ${selectedTeams.length} team(s)?`,
      header: 'Confirm Deletion',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          const token = await getToken();
          for (const t of selectedTeams) {
            await deleteTeam(t.id, token);
          }
          toast.current?.show({ severity: 'success', summary: 'Deleted', detail: 'Team(s) deleted.' });
          setSelectedTeams([]);
          loadTeams();
        } catch (err) {
          toast.current?.show({ severity: 'error', summary: 'Error', detail: err.message || 'Failed to delete.' });
        }
      },
    });
  };

  const moreItems = [
    {
      label: 'Delete Team',
      icon: 'pi pi-trash',
      command: confirmDelete,
      disabled: selectedTeams.length === 0,
    },
  ];

  const filtered = teams.filter((t) => {
    if (!globalSearch.trim()) return true;
    const q = globalSearch.toLowerCase();
    return (t.name || '').toLowerCase().includes(q);
  });

  return (
    <div className="p-5">
      <Toast ref={toast} position="top-right" />
      <ConfirmDialog />

      <div className="flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
        <h2 className="text-4xl font-bold m-0">Teams</h2>
        {showTip && (
          <Message
            severity="info"
            style={{
              backgroundColor: '#e6f4fa',
              color: '#0c5460',
              borderRadius: '8px',
               border: 'b6e0f2',
              padding: '1rem',
              maxWidth: '700px',
            }}
            content={
              <div className="flex justify-content-between align-items-start w-full">
                <span className="mr-3">
                  Use the search box to filter. Click <b>Add Team</b> to create a new team, or select rows and use the menu to delete.
                </span>
                <Button
                  icon="pi pi-times"
                  className="p-button-text p-button-sm"
                  onClick={() => setShowTip(false)}
                  style={{ color: '#0c5460' }}
                />
              </div>
            }
          />
        )}
      </div>

      <div className="flex justify-content-between align-items-center mb-3 flex-wrap gap-3">
        <InputText
          placeholder="Search Teams"
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          className="border-round-xl text-sm search-input"
        />

        <div className="flex gap-2 align-items-center">
          <Button
            label="Add Team"
            icon="pi pi-plus"
            className="text-white unified-button"
            onClick={() => setDisplayAddDialog(true)}
          />

          <Button
            icon="pi pi-ellipsis-v"
            className="p-button-text"
            style={{ height: '2.5rem' }}
            onClick={(e) => moreMenu.current.toggle(e)}
            aria-haspopup
          />
          <Menu model={moreItems} popup ref={moreMenu} />
        </div>
      </div>

      <DataTable
        value={filtered}
        paginator
        rows={10}
        loading={loading}
        selection={selectedTeams}
        onSelectionChange={(e) => setSelectedTeams(e.value)}
        dataKey="id"
        className="shadow-2"
        tableStyle={{ minWidth: '50rem' }}
        rowsPerPageOptions={[10, 20, 35, 50]}
        responsiveLayout="scroll"
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />
        <Column field="name" header="Team Name" sortable />
        <Column
          field="created_at"
          header="Created At"
          sortable
          body={(row) =>
            row?.created_at ? new Date(row.created_at).toISOString().split('T')[0] : '-'
          }
        />
      </DataTable>

      <Dialog
        header="Create Team"
        visible={displayAddDialog}
        onHide={() => setDisplayAddDialog(false)}
        style={{ width: '420px' }}
        footer={
          <div className="flex justify-content-end gap-2">
            <Button
              label="Cancel"
              className="p-button-text"
              onClick={() => setDisplayAddDialog(false)}
            />
            <Button
              label="Create"
              className="p-button-success"
              onClick={handleCreateTeam}
            />
          </div>
        }
      >
        <div className="flex flex-column gap-3">
          <label className="text-sm">Team Name</label>
          <InputText
            className="w-full"
            placeholder="Enter team name"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateTeam();
            }}
          />
        </div>
      </Dialog>
    </div>
  );
};

export default TeamListPage;
