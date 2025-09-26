import React, { useEffect, useState } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Tooltip } from "primereact/tooltip";
import { Card } from "primereact/card";
import { InputText } from "primereact/inputtext";
import { ProgressSpinner } from "primereact/progressspinner";
import trashService from "../services/trashService";
import { useUser } from "@clerk/clerk-react";

const disabledButton = (label) => (
  <>
    <Button
      label={label}
      icon={label === "Restore" ? "pi pi-undo" : "pi pi-trash"}
      className={label === "Restore" ? "p-button-success p-button-sm" : "p-button-danger p-button-sm"}
      disabled
      data-pr-tooltip="Coming soon"
      style={{ marginRight: 8 }}
    />
    <Tooltip target=".p-button[disabled]" />
  </>
);

const searchInputStyle = {
  paddingLeft: "2.5rem" // Increase padding for more space between icon and text
};

const searchIconStyle = {
  left: "0.75rem" // Move icon slightly right for spacing
};

export default function TrashPage() {
  const [feeds, setFeeds] = useState([]);
  const [species, setSpecies] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [globalFilter, setGlobalFilter] = useState("");
  const { getToken } = useUser();

  useEffect(() => {
    const fetchTrash = async () => {
      setLoading(true);
      try {
        const token = await getToken();
        const [feedsRes, speciesRes, ingredientsRes] = await Promise.all([
          trashService.getDeletedFeeds(token),
          trashService.getDeletedSpecies(token),
          trashService.getDeletedIngredients(token),
        ]);
        setFeeds(feedsRes);
        setSpecies(speciesRes);
        setIngredients(ingredientsRes);
      } catch (err) {
        setFeeds([]);
        setSpecies([]);
        setIngredients([]);
      }
      setLoading(false);
    };
    fetchTrash();
    // eslint-disable-next-line
  }, []);

  const renderActions = () => (
    <>
      {disabledButton("Restore")}
      {disabledButton("Delete Permanently")}
    </>
  );

  // Professional search/filter bar above the table
  const renderSearchBar = (placeholder) => (
    <div className="p-d-flex p-ai-center p-jc-end p-mb-3">
      <span className="p-input-icon-left trash-searchbar" style={{ position: "relative" }}>
        <i className="pi pi-search" style={searchIconStyle} />
        <InputText
          type="search"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder={placeholder}
          style={searchInputStyle}
        />
      </span>
    </div>
  );

  return (
    <div className="p-mt-4 p-p-2" style={{ maxWidth: 1200, margin: "0 auto" }}>
      <Card
        title={<span style={{ fontSize: "2rem", fontWeight: 600 }}>Trash Bin</span>}
        subTitle={<span style={{ fontSize: "1.1rem", color: "#555" }}>View and manage deleted items.</span>}
        className="p-shadow-3"
        style={{ borderRadius: 12, padding: 0 }}
      >
        <div className="p-p-3">
          <TabView activeIndex={activeIndex} onTabChange={e => setActiveIndex(e.index)}>
            <TabPanel header="Feeds">
              {renderSearchBar("Search deleted feeds...")}
              {loading ? (
                <div className="p-d-flex p-jc-center p-ai-center" style={{ minHeight: 120 }}>
                  <ProgressSpinner />
                </div>
              ) : (
                <DataTable
                  value={feeds}
                  paginator
                  rows={10}
                  globalFilter={globalFilter}
                  emptyMessage="No deleted feeds found."
                  responsiveLayout="scroll"
                  className="p-datatable-striped"
                  style={{ minWidth: "100%" }}
                >
                  <Column field="name" header="Feed Name" sortable />
                  <Column field="deletedBy" header="Deleted By" sortable />
                  <Column field="deletedAt" header="Deleted At" sortable />
                  <Column field="reason" header="Reason" />
                  <Column header="Actions" body={renderActions} style={{ minWidth: 180 }} />
                </DataTable>
              )}
            </TabPanel>
            <TabPanel header="Species">
              {renderSearchBar("Search deleted species...")}
              {loading ? (
                <div className="p-d-flex p-jc-center p-ai-center" style={{ minHeight: 120 }}>
                  <ProgressSpinner />
                </div>
              ) : (
                <DataTable
                  value={species}
                  paginator
                  rows={10}
                  globalFilter={globalFilter}
                  emptyMessage="No deleted species found."
                  responsiveLayout="scroll"
                  className="p-datatable-striped"
                  style={{ minWidth: "100%" }}
                >
                  <Column field="name" header="Species Name" sortable />
                  <Column field="deletedBy" header="Deleted By" sortable />
                  <Column field="deletedAt" header="Deleted At" sortable />
                  <Column field="reason" header="Reason" />
                  <Column header="Actions" body={renderActions} style={{ minWidth: 180 }} />
                </DataTable>
              )}
            </TabPanel>
            <TabPanel header="Ingredients">
              {renderSearchBar("Search deleted ingredients...")}
              {loading ? (
                <div className="p-d-flex p-jc-center p-ai-center" style={{ minHeight: 120 }}>
                  <ProgressSpinner />
                </div>
              ) : (
                <DataTable
                  value={ingredients}
                  paginator
                  rows={10}
                  globalFilter={globalFilter}
                  emptyMessage="No deleted ingredients found."
                  responsiveLayout="scroll"
                  className="p-datatable-striped"
                  style={{ minWidth: "100%" }}
                >
                  <Column field="name" header="Ingredient Name" sortable />
                  <Column field="deletedBy" header="Deleted By" sortable />
                  <Column field="deletedAt" header="Deleted At" sortable />
                  <Column field="reason" header="Reason" />
                  <Column header="Actions" body={renderActions} style={{ minWidth: 180 }} />
                </DataTable>
              )}
            </TabPanel>
          </TabView>
        </div>
      </Card>
    </div>
  );
}
