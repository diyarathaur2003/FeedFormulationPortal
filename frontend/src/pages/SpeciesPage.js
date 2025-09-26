
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Card } from "primereact/card";
import { TabView, TabPanel } from "primereact/tabview";
import { Dialog } from "primereact/dialog";
import { Toast } from "primereact/toast";
import { useAuth } from "@clerk/clerk-react";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import "../styles/species.css";
import NutritionalValuesForm from "../components/NutritionalValuesForm";
import greenlipAbaloneImg from "../assets/images/GreenlipAbaloneMeat.png";
import {
  getAllSpecies,
  deleteSpecies,
  searchSpecies,
} from "../services/speciesService";

// Configure Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png')
});

// Species data with original IDs
const speciesDataList = [
  {
    id: 'AtlanticSalmon',
    commonName: 'Atlantic Salmon',
    scientificName: 'Salmo Salar',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Chordata',
      'Class: Actinopterygii',
      'Order: Salmoniformes',
      'Family: Salmonidae',
      'Genus: Salmo'
    ],
    habitat: 'Freshwater Rivers, The Ocean',
    diet: 'Fed high-protein pellets containing fishmeal, fish oils and vegetable oils tailored for growth stages.',
    funFacts: [
      'The name "Atlantic Salmon" comes from their native habitat along the Atlantic Ocean.',
      'Atlantic Salmon can live up to 13-16 years, reach lengths of up to 150cm and can weigh as much as 39kg or more.',
      'They are native to rivers flowing into the North Atlantic Ocean, found in North America, Europe and introduced in places like Australia.'
    ],
    miniMap: [
      {lat: 60, lng: -5, label: 'North Atlantic- Europe'},
      {lat: 45, lng: -60, label: 'North Atlantic- Canada'}
    ]
  },
  {
    id: 'Barramundi',
    commonName: 'Barramundi',
    scientificName: 'Lates Calcarifer',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Chordata',
      'Class: Actinopterygii',
      'Order: Perciformes',
      'Family: Latidae',
      'Genus: Lates'
    ],
    habitat: 'Rivers, Estuaries, Coastal Waters',
    diet: 'Fed floating pellets formulated to mimic natural diet, with balanced proteins, oils, vitamins and minerals.',
    funFacts: [
      'The name "Barramundi" originates from an Aboriginal Australian language meaning "large-scaled river fish".',
      'Barramundi can live over 20 years, grow up to 1.5m long and weigh up to 50kg.',
      'They are native to Northern Australia and also found in Southeast Asia and parts of India and Sri Lanka.'
    ],
    miniMap: [
      {lat: -12, lng: 130, label: 'Northern Australia'},
      {lat: 10, lng: 100, label: 'Southeast Asia'}
    ]
  },
  {
    id: 'AustralianHybridAbalone',
    commonName: 'Australian Hybrid Abalone',
    scientificName: 'Haliotis Laevigata x Haliotis Rubra',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Mollusca',
      'Class: Gastropoda',
      'Order: Vetigastropoda',
      'Family: Haliotidae',
      'Genus: Haliotis'
    ],
    habitat: 'Rocky Reefs',
    diet: 'Fed formulated diets based on macroalgae or algae-based pellets rich in protein.',
    funFacts: [
      'The name "Australian Hybrid Abalone" comes from breeding greenlip abalone and blacklip abalone together in Australia.',
      'Australian Hybrid Abalone can live up to 5 years, grow to around 20cm or larger in shell size and can weigh up to 2kg or more depending on the species involved in the hybrid.',
      'They are native to Australia and are also found in the waters of southern and western Australia where they are farmed in controlled aquaculture environments.'
    ],
    miniMap: [
      {lat: -35, lng: 138, label: 'Southern Australia'},
      {lat: -30, lng: 115, label: 'Western Australia'}
    ]
  },
  {
    id: 'GreenlipAbalone',
    commonName: 'Greenlip Abalone',
    scientificName: 'Haliotis Laevigata',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Mollusca',
      'Class: Gastropoda',
      'Order: Vetigastropoda',
      'Family: Haliotidae',
      'Genus: Haliotis'
    ],
    habitat: 'Rocky Reefs',
    diet: 'Fed high-protein algae-based pellets.',
    funFacts: [
      'The name "Greenlip Abalone" comes from the distinctive green coloration on the edge of its shell.',
      'Greenlip Abalone can live up to 30 years, grow shells up to 15-20cm in length and can weigh around 0.5 to 1.5kg when fully grown.',
      'They are native to the southern coast of Australia and is commercially farmed, especially in Western Australia.'
    ],
    miniMap: [
      {lat: -34, lng: 135, label: 'Southern Australia'},
      {lat: -30, lng: 115, label: 'Western Australia'}
    ]
  },
  {
    id: 'WhitelegShrimp',
    commonName: 'Whiteleg Shrimp',
    scientificName: 'Litopenaeus Vannamei',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Arthropoda',
      'Class: Malacostraca',
      'Order: Decapoda',
      'Family: Penaeidae',
      'Genus: Litopenaeus'
    ],
    habitat: 'Coastal, Estuarine Waters',
    diet: 'Fed commercial shrimp pellets containing proteins, lipids, vitamins and minerals suitable for omnivorous diet.',
    funFacts: [
      'The name "Whiteleg Shrimp" refers to their pale-colored legs contrasting with the rest of their body.',
      'Whiteleg Shrimp typically live 1-2 years, grow to about 20cm in length and weigh between 30 to 80g.',
      'They are native to the Pacific coast of Central and South America and are now farmed worldwide including in Asia and Australia.'
    ],
    miniMap: [
      {lat: 12, lng: -90, label: 'Central America'},
      {lat: -3, lng: -80, label: 'South America'}
    ]
  },
  {
    id: 'BlackTigerShrimp',
    commonName: 'Black Tiger Shrimp',
    scientificName: 'Penaeus Monodon',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Arthropoda',
      'Class: Malacostraca',
      'Order: Decapoda',
      'Family: Penaeidae',
      'Genus: Penaeus'
    ],
    habitat: 'Estuaries, Coastal Waters, Mangroves',
    diet: 'Fed protein-rich commercial pellets formulated for shrimp growth.',
    funFacts: [
      'The name "Black Tiger Shrimp" comes from the black stripes across their body resembling a tiger pattern.',
      'Black Tiger Shrimp can live up to 2 years, grow to around 30cm in length and weigh up to 85g.',
      'They are native to the Indo-Pacific region, including waters of India, Southeast Asia and northern Australia.'
    ],
    miniMap: [
      {lat: 15, lng: 80, label: 'India'},
      {lat: 5, lng: 100, label: 'Southeast Asia'}
    ]
  },
  {
    id: 'YellowtailKingfish',
    commonName: 'Yellowtail Kingfish',
    scientificName: 'Seriola Lalandi',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Chordata',
      'Class: Actinopterygii',
      'Order: Carangiformes',
      'Family: Carangidae',
      'Genus: Seriola'
    ],
    habitat: 'Rocky Reefs, Offshore Waters',
    diet: 'Fed high-protein floating or sinking pellets containing fishmeal and fish oils designed for carnivorous diet.',
    funFacts: [
      'The name "Yellowtail Kingfish" refers to their bright yellow tail fin which distinguishes them from other kingfish species.',
      'Yellowtail Kingfish can live up to 30 years, grow to over 1.8m in length and weigh up to 40kg.',
      'They are native to coastal waters around southern Australia and New Zealand, often found near reefs and rocky areas.'
    ],
    miniMap: [
      {lat: -34, lng: 138, label: 'Southern Australia'},
      {lat: -40, lng: 174, label: 'New Zealand'}
    ]
  }
];

const buildImageMap = () => {
  const map = {};

  try {
    const modules = import.meta.glob("../assets/images/*.{webp,jpg,jpeg,png}", {
      eager: true,
    });
    Object.keys(modules).forEach((path) => {
      const key = path.split("/").pop().toLowerCase();
      const mod = modules[path];
      map[key] = mod && mod.default ? mod.default : mod;
    });
  } catch (_) {}

  try {
    const req = require.context(
      "../assets/images",
      false,
      /\.(webp|jpe?g|png)$/i
    );
    req.keys().forEach((k) => {
      const key = k.replace("./", "").toLowerCase();
      map[key] = req(k);
    });
  } catch (_) {}

  return map;
};

const imageMap = buildImageMap();

const fallbackImg =
  imageMap["marine.jpg"] ||
  imageMap["marine.webp"] ||
  imageMap["marine.png"] ||
  null;

const manualImageMap = {
  "Greenlip Abalone": greenlipAbaloneImg,
};

const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/[^a-z0-9\s\-]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const variantsFor = (name) => {
  const n = normalize(name);
  const withHyphen = n.replace(/\s+/g, "-");
  const withSpace = n;
  const raw = name.toLowerCase();

  const exts = [".webp", ".jpg", ".jpeg", ".png"];
  const bases = [withHyphen, withSpace, raw];

  const files = [];
  bases.forEach((b) => exts.forEach((e) => files.push(`${b}${e}`)));
  return files;
};

const getLocalSpeciesImage = (speciesName) => {
  if (manualImageMap[speciesName]) return manualImageMap[speciesName];

  const candidates = variantsFor(speciesName);
  for (const c of candidates) {
    const hit = imageMap[c];
    if (hit) return hit;
  }

  return fallbackImg;
};

const WEIGHT_CATEGORIES = {
  1: "Nursery (<350 g)",
  2: "Grower (350-1000 g)",
  3: "Large (1000+ g)",
  4: "Nursery (0-5 g)",
  5: "Grower (5-15 g)",
  6: "Large (15-30+ g)",
};

const DIET_SPECS = {
  "1-1": {
    protein_min: 46,
    protein_max: 52,
    lipid_min: 20,
    lipid_max: 24,
    gross_energy_min: 20,
    gross_energy_max: 23,
    phosphorus_min: 1,
    phosphorus_max: 2,
    lcPUFA_min: 2,
    lcPUFA_max: 4,
  },
  "1-2": {
    protein_min: 40,
    protein_max: 46,
    lipid_min: 24,
    lipid_max: 30,
    gross_energy_min: 23,
    gross_energy_max: 26,
    phosphorus_min: 1,
    phosphorus_max: 2,
    lcPUFA_min: 1,
    lcPUFA_max: 3,
  },
  "1-3": {
    protein_min: 36,
    protein_max: 42,
    lipid_min: 30,
    lipid_max: 38,
    gross_energy_min: 24,
    gross_energy_max: 28,
    phosphorus_min: 0.5,
    phosphorus_max: 1.5,
    lcPUFA_min: 0,
    lcPUFA_max: 2,
  },
  "2-1": {
    protein_min: 50,
    protein_max: 55,
    lipid_min: 10,
    lipid_max: 15,
    gross_energy_min: 18,
    gross_energy_max: 19,
    phosphorus_min: 1,
  },
  "2-2": { protein_min: 45, protein_max: 50, lipid_min: 15, lipid_max: 20 },
  "2-3": {
    protein_min: 40,
    protein_max: 45,
    lipid_min: 20,
    lipid_max: 25,
    gross_energy_min: 20,
    gross_energy_max: 22,
    phosphorus_min: 0.8,
  },
};

const INGREDIENT_SPECS = {
  "1-1": [
    { ingredient_name: "Fishmeal (anchovy)", min_value: 30, max_value: 50 },
    { ingredient_name: "Poultry meal", min_value: 0, max_value: 15 },
    { ingredient_name: "Wheat flour", min_value: 10, max_value: 100 },
  ],
  "1-2": [
    { ingredient_name: "Fishmeal (anchovy)", min_value: 15, max_value: 50 },
    { ingredient_name: "Poultry meal", min_value: 0, max_value: 15 },
    { ingredient_name: "Wheat flour", min_value: 10, max_value: 100 },
  ],
  "1-3": [
    { ingredient_name: "Fishmeal (anchovy)", min_value: 5, max_value: 50 },
    { ingredient_name: "Poultry meal", min_value: 0, max_value: 15 },
    { ingredient_name: "Wheat flour", min_value: 15, max_value: 100 },
  ],
  "2-1": [
    { ingredient_name: "Fishmeal (anchovy)", min_value: 15, max_value: 30 },
    { ingredient_name: "Fish oil (Menhaden)", min_value: 4, max_value: null },
  ],
};

const SpeciesPage = () => {
  const navigate = useNavigate();
  const toast = useRef(null);
  const { getToken } = useAuth();

  const [species, setSpecies] = useState([]);
  const [expandedRows, setExpandedRows] = useState(null);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [expandedMap, setExpandedMap] = useState({});

  const showToast = (severity, summary, detail, life = 3000) =>
    toast.current?.show({ severity, summary, detail, life });

  const transformApiToFrontend = (apiData) => {
    if (!apiData || !Array.isArray(apiData)) {
      // If API data is empty, use speciesDataList directly
      return speciesDataList.map((speciesInfo) => ({
        id: speciesInfo.id,
        name: speciesInfo.commonName,
        scientificName: speciesInfo.scientificName,
        type: "Fish",
        isParent: true,
        description: speciesInfo.description || speciesInfo.funFacts?.join(" ") || "No description available.",
        funFacts: speciesInfo.funFacts || [],
        miniMap: speciesInfo.miniMap || [],
        habitat: speciesInfo.habitat || "No habitat information available.",
        diet: speciesInfo.diet || "No diet information available.",
        classification: speciesInfo.classification || [],
        children: [],
      }));
    }

    const speciesMap = {};
    apiData.forEach((item) => {
      const id = item.id;
      // Only process if ID matches one in speciesDataList
      const speciesInfo = speciesDataList.find(s => s.id === id) || {};
      if (!speciesMap[id] && speciesInfo.id) {
        speciesMap[id] = {
          id,
          name: speciesInfo.commonName || item.common_name || "Unknown Species",
          scientificName: speciesInfo.scientificName || item.scientific_name || "Unknown",
          type: "Fish",
          isParent: true,
          description: item.general_info || speciesInfo.funFacts?.join(" ") || "No description available.",
          funFacts: speciesInfo.funFacts || [],
          miniMap: speciesInfo.miniMap || [],
          habitat: speciesInfo.habitat || "No habitat information available.",
          diet: speciesInfo.diet || "No diet information available.",
          classification: speciesInfo.classification || [],
          children: [],
        };
      }

      // Generate child lifestages only for valid IDs
      if (speciesInfo.id) {
        for (let wcId = 1; wcId <= 6; wcId++) {
          const k = `${id}-${wcId}`;
          if (DIET_SPECS[k]) {
            speciesMap[id].children.push({
              id: `${id}-${wcId}`,
              name: `${speciesInfo.commonName || item.common_name || "Unknown"} - ${WEIGHT_CATEGORIES[wcId]}`,
              scientificName: speciesInfo.scientificName || item.scientific_name || "Unknown",
              type: "Lifestage",
              parentId: id,
              weightCatId: wcId,
              description: item.general_info || speciesInfo.funFacts?.join(" ") || "No description available.",
              funFacts: speciesInfo.funFacts || [],
              miniMap: speciesInfo.miniMap || [],
              habitat: speciesInfo.habitat || "No habitat information available.",
              diet: speciesInfo.diet || "No diet information available.",
              classification: speciesInfo.classification || [],
              dietSpecs: DIET_SPECS[k],
              ingredients: INGREDIENT_SPECS[k] || [],
            });
          }
        }
      }
    });

    // Ensure all species from speciesDataList are included, even if not in API data
    speciesDataList.forEach((speciesInfo) => {
      if (!speciesMap[speciesInfo.id]) {
        speciesMap[speciesInfo.id] = {
          id: speciesInfo.id,
          name: speciesInfo.commonName,
          scientificName: speciesInfo.scientificName,
          type: "Fish",
          isParent: true,
          description: speciesInfo.description || speciesInfo.funFacts?.join(" ") || "No description available.",
          funFacts: speciesInfo.funFacts || [],
          miniMap: speciesInfo.miniMap || [],
          habitat: speciesInfo.habitat || "No habitat information available.",
          diet: speciesInfo.diet || "No diet information available.",
          classification: speciesInfo.classification || [],
          children: [],
        };
      }
    });

    return Object.values(speciesMap);
  };

  const fetchSpecies = useCallback(async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const response = await getAllSpecies(token);
      if (response?.success) {
        setSpecies(transformApiToFrontend(response.data));
      } else {
        // Fallback to speciesDataList if API fails
        setSpecies(transformApiToFrontend([]));
        showToast("error", "Error", "Failed to fetch species, using local data");
      }
    } catch (e) {
      console.error(e);
      // Fallback to speciesDataList on error
      setSpecies(transformApiToFrontend([]));
      showToast("error", "Error", "Failed to fetch species, using local data");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchSpecies();
  }, [fetchSpecies]);

  const handleSearch = async () => {
    if (isSearchActive) {
      setSearchTerm("");
      setIsSearchActive(false);
      fetchSpecies();
      return;
    }
    if (!searchTerm.trim()) {
      fetchSpecies();
      return;
    }
    try {
      setLoading(true);
      const token = await getToken();
      const response = await searchSpecies(token, searchTerm);
      if (response?.success) {
        setSpecies(transformApiToFrontend(response.data));
        setIsSearchActive(true);
      } else {
        // Fallback to speciesDataList filtered by search term
        const filtered = speciesDataList.filter(s =>
          s.commonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.scientificName.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setSpecies(transformApiToFrontend(filtered));
        showToast("error", "Error", "Failed to search species, showing local matches");
      }
    } catch (e) {
      console.error(e);
      // Fallback to speciesDataList filtered by search term
      const filtered = speciesDataList.filter(s =>
        s.commonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.scientificName.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setSpecies(transformApiToFrontend(filtered));
      showToast("error", "Error", "Failed to search species, showing local matches");
    } finally {
      setLoading(false);
    }
  };

  const handleViewSpecies = (row) => {
    setSelectedSpecies(row);
    setActiveTab(0);
  };

  const handleAddSpecies = () => navigate("/add-species");
  const handleAddCategory = (parentId) => navigate(`/add-species?parentId=${parentId}`);
  const handleEditSpecies = (id) => navigate(`/add-species/${id}`);

  const confirmDelete = (row) => {
    setSelectedSpecies(row);
    setDeleteDialog(true);
  };
  const hideDeleteDialog = () => setDeleteDialog(false);

  const deleteSpeciesItem = async () => {
    try {
      const token = await getToken();
      const idToDelete = selectedSpecies.parentId
        ? String(selectedSpecies.parentId)
        : String(selectedSpecies.id);
      const res = await deleteSpecies(token, idToDelete);
      if (res?.success) {
        if (selectedSpecies.parentId) {
          setSpecies((prev) =>
            prev.map((s) =>
              s.id.toString() === selectedSpecies.parentId.toString()
                ? {
                    ...s,
                    children: s.children.filter((c) => c.id !== selectedSpecies.id),
                  }
                : s
            )
          );
        } else {
          setSpecies((prev) =>
            prev.filter((s) => s.id.toString() !== selectedSpecies.id.toString())
          );
        }
        setDeleteDialog(false);
        setSelectedSpecies(null);
        showToast("success", "Deleted", "Species deleted");
      } else {
        showToast("error", "Error", res?.message || "Delete failed");
      }
    } catch (e) {
      console.error(e);
      showToast("error", "Error", "Delete failed");
    }
  };

  const renderDescription = (text, id) => {
    const displayText = text || "No description available.";
    const maxLen = 260;
    const isLong = displayText.length > maxLen;
    const isExpanded = !!expandedMap[id];
    const truncated = isLong ? displayText.slice(0, maxLen) + "…" : displayText;
    return (
      <>
        <p className="species-description m-0">
          {isExpanded ? displayText : truncated}
        </p>
        {isLong && (
          <div className="mt-2">
            <Button
              label={isExpanded ? "Hide" : "Show more"}
              className="p-button-text p-button-sm"
              onClick={() =>
                setExpandedMap((p) => ({ ...p, [id]: !isExpanded }))
              }
            />
          </div>
        )}
      </>
    );
  };

  const parentActionTemplate = (row) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-plus"
        className="p-button-rounded p-button-text"
        onClick={() => handleAddCategory(row.id)}
        tooltip="Add Subcategory"
      />
      <Button
        icon="pi pi-eye"
        className={`p-button-rounded p-button-text ${
          selectedSpecies && selectedSpecies.id === row.id ? "p-button-info" : ""
        }`}
        onClick={() => handleViewSpecies(row)}
        tooltip="View"
      />
    </div>
  );

  const childActionTemplate = (row) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-pencil"
        className="p-button-rounded p-button-text"
        onClick={() => handleEditSpecies(row.id)}
        tooltip="Edit"
      />
      <Button
        icon="pi pi-trash"
        className="p-button-rounded p-button-text p-button-danger"
        onClick={() => confirmDelete(row)}
        tooltip="Delete"
      />
      <Button
        icon="pi pi-eye"
        className={`p-button-rounded p-button-text ${
          selectedSpecies && selectedSpecies.id === row.id ? "p-button-info" : ""
        }`}
        onClick={() => handleViewSpecies(row)}
        tooltip="View"
      />
    </div>
  );

  const actionBodyTemplate = (row) =>
    row.isParent ? parentActionTemplate(row) : childActionTemplate(row);

  const rowExpansionTemplate = (data) => (
    <div className="pl-4 ml-2">
      {data.children && data.children.length > 0 ? (
        <DataTable value={data.children} className="p-datatable-sm" showHeaders={false}>
          <Column field="name" />
          <Column body={childActionTemplate} style={{ width: "150px" }} />
        </DataTable>
      ) : (
        <div className="p-3 text-center">
          <i className="pi pi-info-circle mr-2"></i>No subcategories
        </div>
      )}
    </div>
  );

  const rowClassName = (row) => ({
    "is-active-row":
      !!selectedSpecies &&
      (selectedSpecies.id === row.id || selectedSpecies.parentId === row.id),
  });

  return (
    <div className="species-page p-4">
      <Toast ref={toast} />

      <div className="species-panel">
        {/* LEFT LIST */}
        <div>
          <Card>
            <div className="flex mb-4">
              <span className="flex-1 mr-2">
                <InputText
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search species..."
                  className="w-full"
                />
              </span>
              <Button
                label={isSearchActive ? "Clear" : "Search"}
                icon={isSearchActive ? "pi pi-times" : "pi pi-search"}
                className={isSearchActive ? "p-button-danger" : ""}
                onClick={handleSearch}
              />
            </div>

            <DataTable
              value={species.filter((s) => s.isParent)}
              expandedRows={expandedRows}
              onRowToggle={(e) => setExpandedRows(e.data)}
              rowExpansionTemplate={rowExpansionTemplate}
              paginator
              rows={6}
              loading={loading}
              emptyMessage="No species found"
              className="p-datatable-sm"
              stripedRows
              rowClassName={rowClassName}
            >
              <Column expander style={{ width: "3em" }} />
              <Column field="name" header="Species Name" sortable />
              <Column
                body={actionBodyTemplate}
                header="Action"
                style={{ width: "160px" }}
              />
            </DataTable>

            <div className="flex justify-content-end mt-4">
              <Button
                label="Add Species Category"
                icon="pi pi-plus"
                onClick={handleAddSpecies}
              />
            </div>
          </Card>
        </div>

        {/* RIGHT DETAILS */}
        <div>
          {selectedSpecies ? (
            <Card className="species-card">
              {/* HERO image */}
              <div className="species-hero mb-3">
                <img
                  src={getLocalSpeciesImage(selectedSpecies.name)}
                  alt={selectedSpecies.name}
                />
                <div className="species-hero-overlay" />
                <div className="species-hero-title">
                  <h2 className="m-0">{selectedSpecies.name}</h2>
                  <span className="scientific-copy">
                    <i className="pi pi-leaf" />
                    <span>{selectedSpecies.scientificName || "—"}</span>
                    <button
                      title="Copy scientific name"
                      onClick={() => {
                        if (selectedSpecies.scientificName) {
                          navigator.clipboard.writeText(
                            selectedSpecies.scientificName
                          );
                          showToast(
                            "success",
                            "Copied",
                            "Scientific name copied"
                          );
                        }
                      }}
                    >
                      <i className="pi pi-copy" />
                    </button>
                  </span>
                  <div className="species-stats">
                    <span className="species-chip">
                      Subcategories: {selectedSpecies.children?.length || 0}
                    </span>
                    <span className="species-chip">Type: {selectedSpecies.type}</span>
                  </div>
                </div>
              </div>

              <TabView
                activeIndex={activeTab}
                onTabChange={(e) => setActiveTab(e.index)}
              >
                <TabPanel header="General Info">
                  <div className="mb-3">
                    <strong>Description:</strong>
                    {renderDescription(
                      selectedSpecies.description,
                      selectedSpecies.id
                    )}
                  </div>
                  <div className="mb-3">
                    <strong>Habitat:</strong> {selectedSpecies.habitat}
                  </div>
                  <div className="mb-3">
                    <strong>Diet:</strong> {selectedSpecies.diet}
                  </div>
                  <div>
                    <strong>Classification:</strong>
                    {selectedSpecies.classification && selectedSpecies.classification.length > 0 ? (
                      <ul className="mt-2">
                        {selectedSpecies.classification.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2">No classification information available.</p>
                    )}
                  </div>
                </TabPanel>

                <TabPanel header="Fun Facts">
                  {selectedSpecies.funFacts && selectedSpecies.funFacts.length > 0 ? (
                    <ul>
                      {selectedSpecies.funFacts.map((fact, idx) => (
                        <li key={idx}>{fact}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No fun facts available.</p>
                  )}
                </TabPanel>

                <TabPanel header="Natural Distribution">
                  {selectedSpecies.miniMap && selectedSpecies.miniMap.length > 0 ? (
                    <MapContainer
                      center={[selectedSpecies.miniMap[0].lat, selectedSpecies.miniMap[0].lng]}
                      zoom={3}
                      scrollWheelZoom={false}
                      style={{ height: '300px', width: '100%', borderRadius: '12px', marginTop: '1rem' }}
                    >
                      <TileLayer
                        url="https://cartodb-basemaps-a.global.ssl.fastly.net/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
                      />
                      {selectedSpecies.miniMap.map((point, idx) => (
                        <Marker key={idx} position={[point.lat, point.lng]}>
                          <Popup>{point.label}</Popup>
                        </Marker>
                      ))}
                    </MapContainer>
                  ) : (
                    <p>No distribution data available.</p>
                  )}
                </TabPanel>

                <TabPanel header="Diet Specs">
                  <div className="sp-table">
                    <table className="p-datatable-table p-datatable-striped p-datatable-sm">
                      <thead>
                        <tr>
                          <th>Spec</th>
                          <th>Min</th>
                          <th>Max</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const spec =
                            selectedSpecies.dietSpecs ||
                            (selectedSpecies.parentId
                              ? DIET_SPECS[
                                  `${selectedSpecies.parentId}-${selectedSpecies.weightCatId}`
                                ]
                              : null);
                          if (!spec)
                            return (
                              <tr>
                                <td colSpan="3" className="text-center p-3">
                                  No diet specs
                                </td>
                              </tr>
                            );
                          const rows = Object.entries(spec);
                          return rows.map(([k, v]) => {
                            const pretty = k.replace(/_/g, " ");
                            return (
                              <tr key={k}>
                                <td style={{ textTransform: "capitalize" }}>
                                  {pretty}
                                </td>
                                <td>
                                  {typeof v === "object"
                                    ? v.min
                                    : k.endsWith("_min")
                                    ? v
                                    : ""}
                                </td>
                                <td>
                                  {typeof v === "object"
                                    ? v.max
                                    : k.endsWith("_max")
                                    ? v
                                    : ""}
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                </TabPanel>

                <TabPanel header="Ingredient Specs">
                  <div className="sp-table">
                    {(() => {
                      const list =
                        selectedSpecies.ingredients ||
                        (selectedSpecies.parentId
                          ? INGREDIENT_SPECS[
                              `${selectedSpecies.parentId}-${selectedSpecies.weightCatId}`
                            ]
                          : null);
                      if (!list?.length) {
                        return (
                          <div className="p-3 text-center">
                            No ingredient specs
                          </div>
                        );
                      }
                      return (
                        <table className="p-datatable-table p-datatable-striped p-datatable-sm">
                          <thead>
                            <tr>
                              <th>Ingredient</th>
                              <th>Min</th>
                              <th>Max</th>
                            </tr>
                          </thead>
                          <tbody>
                            {list.map((row, i) => (
                              <tr key={i}>
                                <td>{row.ingredient_name}</td>
                                <td>{row.min_value ?? "—"}</td>
                                <td>{row.max_value ?? "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      );
                    })()}
                  </div>
                </TabPanel>

                <TabPanel header="Nutritional Values">
                  <NutritionalValuesForm
                    speciesId={selectedSpecies.id}
                    onSaved={() => showToast("success", "Saved", "Nutritional values saved locally")}
                  />
                </TabPanel>
              </TabView>

              <div className="flex gap-2 mt-3 sp-actions-sticky">
                {!selectedSpecies.isParent && (
                  <>
                    <Button
                      label="Edit"
                      icon="pi pi-pencil"
                      onClick={() => handleEditSpecies(selectedSpecies.id)}
                    />
                    <Button
                      label="Delete"
                      icon="pi pi-trash"
                      className="p-button-danger"
                      onClick={() => confirmDelete(selectedSpecies)}
                    />
                  </>
                )}
              </div>
            </Card>
          ) : (
            <Card>
              <div className="flex flex-column align-items-center justify-content-center p-5">
                <i
                  className="pi pi-image text-5xl mb-3"
                  style={{ color: "var(--primary-color)" }}
                ></i>
                <h3>Species Details</h3>
                <p className="text-center line-height-3">
                  Select a species on the left to view images, general info, and
                  specs.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Delete dialog */}
      <Dialog
        visible={deleteDialog}
        style={{ width: 450 }}
        header="Confirm Delete"
        modal
        onHide={hideDeleteDialog}
        footer={
          <>
            <Button
              label="No"
              icon="pi pi-times"
              className="p-button-text"
              onClick={hideDeleteDialog}
            />
            <Button
              label="Yes"
              icon="pi pi-check"
              className="p-button-danger"
              onClick={deleteSpeciesItem}
            />
          </>
        }
      >
        <div className="flex align-items-center">
          <i className="pi pi-exclamation-triangle mr-2" />
          <span>Delete this species?</span>
        </div>
      </Dialog>
    </div>
  );
};

export default SpeciesPage;






// import React, { useState, useEffect, useRef, useCallback } from "react";
// import { useNavigate } from "react-router";
// import { InputText } from "primereact/inputtext";
// import { Button } from "primereact/button";
// import { DataTable } from "primereact/datatable";
// import { Column } from "primereact/column";
// import { Card } from "primereact/card";
// import { TabView, TabPanel } from "primereact/tabview";
// import { Dialog } from "primereact/dialog";
// import { Toast } from "primereact/toast";
// import { useAuth } from "@clerk/clerk-react";
// import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
// import L from 'leaflet';
// import "../styles/species.css";
// import NutritionalValuesForm from "../components/NutritionalValuesForm";
// import greenlipAbaloneImg from "../assets/images/GreenlipAbaloneMeat.png";
// import {
//   getAllSpecies,
//   deleteSpecies,
//   searchSpecies,
// } from "../services/speciesService";

// // Configure Leaflet marker icons
// delete L.Icon.Default.prototype._getIconUrl;
// L.Icon.Default.mergeOptions({
//   iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
//   iconUrl: require('leaflet/dist/images/marker-icon.png'),
//   shadowUrl: require('leaflet/dist/images/marker-shadow.png')
// });

// // Species data with original IDs
// const speciesDataList = [
//   {
//     id: 'AtlanticSalmon',
//     commonName: 'Atlantic Salmon',
//     scientificName: 'Salmo Salar',
//     classification: [
//       'Kingdom: Animalia',
//       'Phylum: Chordata',
//       'Class: Actinopterygii',
//       'Order: Salmoniformes',
//       'Family: Salmonidae',
//       'Genus: Salmo'
//     ],
//     habitat: 'Freshwater Rivers, The Ocean',
//     diet: 'Fed high-protein pellets containing fishmeal, fish oils and vegetable oils tailored for growth stages.',
//     funFacts: [
//       'The name "Atlantic Salmon" comes from their native habitat along the Atlantic Ocean.',
//       'Atlantic Salmon can live up to 13-16 years, reach lengths of up to 150cm and can weigh as much as 39kg or more.',
//       'They are native to rivers flowing into the North Atlantic Ocean, found in North America, Europe and introduced in places like Australia.'
//     ],
//     miniMap: [
//       {lat: 60, lng: -5, label: 'North Atlantic- Europe'},
//       {lat: 45, lng: -60, label: 'North Atlantic- Canada'}
//     ]
//   },
//   {
//     id: 'Barramundi',
//     commonName: 'Barramundi',
//     scientificName: 'Lates Calcarifer',
//     classification: [
//       'Kingdom: Animalia',
//       'Phylum: Chordata',
//       'Class: Actinopterygii',
//       'Order: Perciformes',
//       'Family: Latidae',
//       'Genus: Lates'
//     ],
//     habitat: 'Rivers, Estuaries, Coastal Waters',
//     diet: 'Fed floating pellets formulated to mimic natural diet, with balanced proteins, oils, vitamins and minerals.',
//     funFacts: [
//       'The name "Barramundi" originates from an Aboriginal Australian language meaning "large-scaled river fish".',
//       'Barramundi can live over 20 years, grow up to 1.5m long and weigh up to 50kg.',
//       'They are native to Northern Australia and also found in Southeast Asia and parts of India and Sri Lanka.'
//     ],
//     miniMap: [
//       {lat: -12, lng: 130, label: 'Northern Australia'},
//       {lat: 10, lng: 100, label: 'Southeast Asia'}
//     ]
//   },
//   {
//     id: 'AustralianHybridAbalone',
//     commonName: 'Australian Hybrid Abalone',
//     scientificName: 'Haliotis Laevigata x Haliotis Rubra',
//     classification: [
//       'Kingdom: Animalia',
//       'Phylum: Mollusca',
//       'Class: Gastropoda',
//       'Order: Vetigastropoda',
//       'Family: Haliotidae',
//       'Genus: Haliotis'
//     ],
//     habitat: 'Rocky Reefs',
//     diet: 'Fed formulated diets based on macroalgae or algae-based pellets rich in protein.',
//     funFacts: [
//       'The name "Australian Hybrid Abalone" comes from breeding greenlip abalone and blacklip abalone together in Australia.',
//       'Australian Hybrid Abalone can live up to 5 years, grow to around 20cm or larger in shell size and can weigh up to 2kg or more depending on the species involved in the hybrid.',
//       'They are native to Australia and are also found in the waters of southern and western Australia where they are farmed in controlled aquaculture environments.'
//     ],
//     miniMap: [
//       {lat: -35, lng: 138, label: 'Southern Australia'},
//       {lat: -30, lng: 115, label: 'Western Australia'}
//     ]
//   },
//   {
//     id: 'GreenlipAbalone',
//     commonName: 'Greenlip Abalone',
//     scientificName: 'Haliotis Laevigata',
//     classification: [
//       'Kingdom: Animalia',
//       'Phylum: Mollusca',
//       'Class: Gastropoda',
//       'Order: Vetigastropoda',
//       'Family: Haliotidae',
//       'Genus: Haliotis'
//     ],
//     habitat: 'Rocky Reefs',
//     diet: 'Fed high-protein algae-based pellets.',
//     funFacts: [
//       'The name "Greenlip Abalone" comes from the distinctive green coloration on the edge of its shell.',
//       'Greenlip Abalone can live up to 30 years, grow shells up to 15-20cm in length and can weigh around 0.5 to 1.5kg when fully grown.',
//       'They are native to the southern coast of Australia and is commercially farmed, especially in Western Australia.'
//     ],
//     miniMap: [
//       {lat: -34, lng: 135, label: 'Southern Australia'},
//       {lat: -30, lng: 115, label: 'Western Australia'}
//     ]
//   },
//   {
//     id: 'WhitelegShrimp',
//     commonName: 'Whiteleg Shrimp',
//     scientificName: 'Litopenaeus Vannamei',
//     classification: [
//       'Kingdom: Animalia',
//       'Phylum: Arthropoda',
//       'Class: Malacostraca',
//       'Order: Decapoda',
//       'Family: Penaeidae',
//       'Genus: Litopenaeus'
//     ],
//     habitat: 'Coastal, Estuarine Waters',
//     diet: 'Fed commercial shrimp pellets containing proteins, lipids, vitamins and minerals suitable for omnivorous diet.',
//     funFacts: [
//       'The name "Whiteleg Shrimp" refers to their pale-colored legs contrasting with the rest of their body.',
//       'Whiteleg Shrimp typically live 1-2 years, grow to about 20cm in length and weigh between 30 to 80g.',
//       'They are native to the Pacific coast of Central and South America and are now farmed worldwide including in Asia and Australia.'
//     ],
//     miniMap: [
//       {lat: 12, lng: -90, label: 'Central America'},
//       {lat: -3, lng: -80, label: 'South America'}
//     ]
//   },
//   {
//     id: 'BlackTigerShrimp',
//     commonName: 'Black Tiger Shrimp',
//     scientificName: 'Penaeus Monodon',
//     classification: [
//       'Kingdom: Animalia',
//       'Phylum: Arthropoda',
//       'Class: Malacostraca',
//       'Order: Decapoda',
//       'Family: Penaeidae',
//       'Genus: Penaeus'
//     ],
//     habitat: 'Estuaries, Coastal Waters, Mangroves',
//     diet: 'Fed protein-rich commercial pellets formulated for shrimp growth.',
//     funFacts: [
//       'The name "Black Tiger Shrimp" comes from the black stripes across their body resembling a tiger pattern.',
//       'Black Tiger Shrimp can live up to 2 years, grow to around 30cm in length and weigh up to 85g.',
//       'They are native to the Indo-Pacific region, including waters of India, Southeast Asia and northern Australia.'
//     ],
//     miniMap: [
//       {lat: 15, lng: 80, label: 'India'},
//       {lat: 5, lng: 100, label: 'Southeast Asia'}
//     ]
//   },
//   {
//     id: 'YellowtailKingfish',
//     commonName: 'Yellowtail Kingfish',
//     scientificName: 'Seriola Lalandi',
//     classification: [
//       'Kingdom: Animalia',
//       'Phylum: Chordata',
//       'Class: Actinopterygii',
//       'Order: Carangiformes',
//       'Family: Carangidae',
//       'Genus: Seriola'
//     ],
//     habitat: 'Rocky Reefs, Offshore Waters',
//     diet: 'Fed high-protein floating or sinking pellets containing fishmeal and fish oils designed for carnivorous diet.',
//     funFacts: [
//       'The name "Yellowtail Kingfish" refers to their bright yellow tail fin which distinguishes them from other kingfish species.',
//       'Yellowtail Kingfish can live up to 30 years, grow to over 1.8m in length and weigh up to 40kg.',
//       'They are native to coastal waters around southern Australia and New Zealand, often found near reefs and rocky areas.'
//     ],
//     miniMap: [
//       {lat: -34, lng: 138, label: 'Southern Australia'},
//       {lat: -40, lng: 174, label: 'New Zealand'}
//     ]
//   }
// ];

// const buildImageMap = () => {
//   const map = {};

//   try {
//     const modules = import.meta.glob("../assets/images/*.{webp,jpg,jpeg,png}", {
//       eager: true,
//     });
//     Object.keys(modules).forEach((path) => {
//       const key = path.split("/").pop().toLowerCase();
//       const mod = modules[path];
//       map[key] = mod && mod.default ? mod.default : mod;
//     });
//   } catch (_) {}

//   try {
//     const req = require.context(
//       "../assets/images",
//       false,
//       /\.(webp|jpe?g|png)$/i
//     );
//     req.keys().forEach((k) => {
//       const key = k.replace("./", "").toLowerCase();
//       map[key] = req(k);
//     });
//   } catch (_) {}

//   return map;
// };

// const imageMap = buildImageMap();

// const fallbackImg =
//   imageMap["marine.jpg"] ||
//   imageMap["marine.webp"] ||
//   imageMap["marine.png"] ||
//   null;

// const manualImageMap = {
//   "Greenlip Abalone": greenlipAbaloneImg,
// };

// const normalize = (s) =>
//   s
//     .toLowerCase()
//     .replace(/’/g, "'")
//     .replace(/[^a-z0-9\s\-]/g, "")
//     .replace(/\s+/g, " ")
//     .trim();

// const variantsFor = (name) => {
//   const n = normalize(name);
//   const withHyphen = n.replace(/\s+/g, "-");
//   const withSpace = n;
//   const raw = name.toLowerCase();

//   const exts = [".webp", ".jpg", ".jpeg", ".png"];
//   const bases = [withHyphen, withSpace, raw];

//   const files = [];
//   bases.forEach((b) => exts.forEach((e) => files.push(`${b}${e}`)));
//   return files;
// };

// const getLocalSpeciesImage = (speciesName) => {
//   if (manualImageMap[speciesName]) return manualImageMap[speciesName];

//   const candidates = variantsFor(speciesName);
//   for (const c of candidates) {
//     const hit = imageMap[c];
//     if (hit) return hit;
//   }

//   return fallbackImg;
// };

// const WEIGHT_CATEGORIES = {
//   1: "Nursery (<350 g)",
//   2: "Grower (350-1000 g)",
//   3: "Large (1000+ g)",
//   4: "Nursery (0-5 g)",
//   5: "Grower (5-15 g)",
//   6: "Large (15-30+ g)",
// };

// const DIET_SPECS = {
//   "1-1": {
//     protein_min: 46,
//     protein_max: 52,
//     lipid_min: 20,
//     lipid_max: 24,
//     gross_energy_min: 20,
//     gross_energy_max: 23,
//     phosphorus_min: 1,
//     phosphorus_max: 2,
//     lcPUFA_min: 2,
//     lcPUFA_max: 4,
//   },
//   "1-2": {
//     protein_min: 40,
//     protein_max: 46,
//     lipid_min: 24,
//     lipid_max: 30,
//     gross_energy_min: 23,
//     gross_energy_max: 26,
//     phosphorus_min: 1,
//     phosphorus_max: 2,
//     lcPUFA_min: 1,
//     lcPUFA_max: 3,
//   },
//   "1-3": {
//     protein_min: 36,
//     protein_max: 42,
//     lipid_min: 30,
//     lipid_max: 38,
//     gross_energy_min: 24,
//     gross_energy_max: 28,
//     phosphorus_min: 0.5,
//     phosphorus_max: 1.5,
//     lcPUFA_min: 0,
//     lcPUFA_max: 2,
//   },
//   "2-1": {
//     protein_min: 50,
//     protein_max: 55,
//     lipid_min: 10,
//     lipid_max: 15,
//     gross_energy_min: 18,
//     gross_energy_max: 19,
//     phosphorus_min: 1,
//   },
//   "2-2": { protein_min: 45, protein_max: 50, lipid_min: 15, lipid_max: 20 },
//   "2-3": {
//     protein_min: 40,
//     protein_max: 45,
//     lipid_min: 20,
//     lipid_max: 25,
//     gross_energy_min: 20,
//     gross_energy_max: 22,
//     phosphorus_min: 0.8,
//   },
// };

// const INGREDIENT_SPECS = {
//   "1-1": [
//     { ingredient_name: "Fishmeal (anchovy)", min_value: 30, max_value: 50 },
//     { ingredient_name: "Poultry meal", min_value: 0, max_value: 15 },
//     { ingredient_name: "Wheat flour", min_value: 10, max_value: 100 },
//   ],
//   "1-2": [
//     { ingredient_name: "Fishmeal (anchovy)", min_value: 15, max_value: 50 },
//     { ingredient_name: "Poultry meal", min_value: 0, max_value: 15 },
//     { ingredient_name: "Wheat flour", min_value: 10, max_value: 100 },
//   ],
//   "1-3": [
//     { ingredient_name: "Fishmeal (anchovy)", min_value: 5, max_value: 50 },
//     { ingredient_name: "Poultry meal", min_value: 0, max_value: 15 },
//     { ingredient_name: "Wheat flour", min_value: 15, max_value: 100 },
//   ],
//   "2-1": [
//     { ingredient_name: "Fishmeal (anchovy)", min_value: 15, max_value: 30 },
//     { ingredient_name: "Fish oil (Menhaden)", min_value: 4, max_value: null },
//   ],
// };

// const SpeciesPage = () => {
//   const navigate = useNavigate();
//   const toast = useRef(null);
//   const { getToken } = useAuth();

//   const [species, setSpecies] = useState([]);
//   const [expandedRows, setExpandedRows] = useState(null);
//   const [isSearchActive, setIsSearchActive] = useState(false);
//   const [selectedSpecies, setSelectedSpecies] = useState(null);
//   const [activeTab, setActiveTab] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [deleteDialog, setDeleteDialog] = useState(false);
//   const [expandedMap, setExpandedMap] = useState({});

//   const showToast = (severity, summary, detail, life = 3000) =>
//     toast.current?.show({ severity, summary, detail, life });

//   const transformApiToFrontend = (apiData) => {
//     if (!apiData || !Array.isArray(apiData)) {
//       // If API data is empty, use speciesDataList directly
//       return speciesDataList.map((speciesInfo) => ({
//         id: speciesInfo.id,
//         name: speciesInfo.commonName,
//         scientificName: speciesInfo.scientificName,
//         type: "Fish",
//         isParent: true,
//         description: speciesInfo.description || "",
//         funFacts: speciesInfo.funFacts || [],
//         miniMap: speciesInfo.miniMap || [],
//         habitat: speciesInfo.habitat || "",
//         diet: speciesInfo.diet || "",
//         classification: speciesInfo.classification || [],
//         children: [],
//       }));
//     }

//     const speciesMap = {};
//     apiData.forEach((item) => {
//       const id = item.id;
//       // Only process if ID matches one in speciesDataList
//       const speciesInfo = speciesDataList.find(s => s.id === id) || {};
//       if (!speciesMap[id] && speciesInfo.id) {
//         speciesMap[id] = {
//           id,
//           name: speciesInfo.commonName || item.common_name || "Unknown Species",
//           scientificName: speciesInfo.scientificName || item.scientific_name || "Unknown",
//           type: "Fish",
//           isParent: true,
//           description: speciesInfo.description || item.general_info || "",
//           funFacts: speciesInfo.funFacts || [],
//           miniMap: speciesInfo.miniMap || [],
//           habitat: speciesInfo.habitat || "",
//           diet: speciesInfo.diet || "",
//           classification: speciesInfo.classification || [],
//           children: [],
//         };
//       }

//       // Generate child lifestages only for valid IDs
//       if (speciesInfo.id) {
//         for (let wcId = 1; wcId <= 6; wcId++) {
//           const k = `${id}-${wcId}`;
//           if (DIET_SPECS[k]) {
//             speciesMap[id].children.push({
//               id: `${id}-${wcId}`,
//               name: `${speciesInfo.commonName || item.common_name || "Unknown"} - ${WEIGHT_CATEGORIES[wcId]}`,
//               scientificName: speciesInfo.scientificName || item.scientific_name || "Unknown",
//               type: "Lifestage",
//               parentId: id,
//               weightCatId: wcId,
//               description: speciesInfo.description || item.general_info || "",
//               funFacts: speciesInfo.funFacts || [],
//               miniMap: speciesInfo.miniMap || [],
//               habitat: speciesInfo.habitat || "",
//               diet: speciesInfo.diet || "",
//               classification: speciesInfo.classification || [],
//               dietSpecs: DIET_SPECS[k],
//               ingredients: INGREDIENT_SPECS[k] || [],
//             });
//           }
//         }
//       }
//     });

//     // Ensure all species from speciesDataList are included, even if not in API data
//     speciesDataList.forEach((speciesInfo) => {
//       if (!speciesMap[speciesInfo.id]) {
//         speciesMap[speciesInfo.id] = {
//           id: speciesInfo.id,
//           name: speciesInfo.commonName,
//           scientificName: speciesInfo.scientificName,
//           type: "Fish",
//           isParent: true,
//           description: speciesInfo.description || "",
//           funFacts: speciesInfo.funFacts || [],
//           miniMap: speciesInfo.miniMap || [],
//           habitat: speciesInfo.habitat || "",
//           diet: speciesInfo.diet || "",
//           classification: speciesInfo.classification || [],
//           children: [],
//         };
//       }
//     });

//     return Object.values(speciesMap);
//   };

//   const fetchSpecies = useCallback(async () => {
//     try {
//       setLoading(true);
//       const token = await getToken();
//       const response = await getAllSpecies(token);
//       if (response?.success) {
//         setSpecies(transformApiToFrontend(response.data));
//       } else {
//         // Fallback to speciesDataList if API fails
//         setSpecies(transformApiToFrontend([]));
//         showToast("error", "Error", "Failed to fetch species, using local data");
//       }
//     } catch (e) {
//       console.error(e);
//       // Fallback to speciesDataList on error
//       setSpecies(transformApiToFrontend([]));
//       showToast("error", "Error", "Failed to fetch species, using local data");
//     } finally {
//       setLoading(false);
//     }
//   }, [getToken]);

//   useEffect(() => {
//     fetchSpecies();
//   }, [fetchSpecies]);

//   const handleSearch = async () => {
//     if (isSearchActive) {
//       setSearchTerm("");
//       setIsSearchActive(false);
//       fetchSpecies();
//       return;
//     }
//     if (!searchTerm.trim()) {
//       fetchSpecies();
//       return;
//     }
//     try {
//       setLoading(true);
//       const token = await getToken();
//       const response = await searchSpecies(token, searchTerm);
//       if (response?.success) {
//         setSpecies(transformApiToFrontend(response.data));
//         setIsSearchActive(true);
//       } else {
//         // Fallback to speciesDataList filtered by search term
//         const filtered = speciesDataList.filter(s =>
//           s.commonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           s.scientificName.toLowerCase().includes(searchTerm.toLowerCase())
//         );
//         setSpecies(transformApiToFrontend(filtered));
//         showToast("error", "Error", "Failed to search species, showing local matches");
//       }
//     } catch (e) {
//       console.error(e);
//       // Fallback to speciesDataList filtered by search term
//       const filtered = speciesDataList.filter(s =>
//         s.commonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         s.scientificName.toLowerCase().includes(searchTerm.toLowerCase())
//       );
//       setSpecies(transformApiToFrontend(filtered));
//       showToast("error", "Error", "Failed to search species, showing local matches");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleViewSpecies = (row) => {
//     setSelectedSpecies(row);
//     setActiveTab(0);
//   };

//   const handleAddSpecies = () => navigate("/add-species");
//   const handleAddCategory = (parentId) => navigate(`/add-species?parentId=${parentId}`);
//   const handleEditSpecies = (id) => navigate(`/add-species/${id}`);

//   const confirmDelete = (row) => {
//     setSelectedSpecies(row);
//     setDeleteDialog(true);
//   };
//   const hideDeleteDialog = () => setDeleteDialog(false);

//   const deleteSpeciesItem = async () => {
//     try {
//       const token = await getToken();
//       const idToDelete = selectedSpecies.parentId
//         ? String(selectedSpecies.parentId)
//         : String(selectedSpecies.id);
//       const res = await deleteSpecies(token, idToDelete);
//       if (res?.success) {
//         if (selectedSpecies.parentId) {
//           setSpecies((prev) =>
//             prev.map((s) =>
//               s.id.toString() === selectedSpecies.parentId.toString()
//                 ? {
//                     ...s,
//                     children: s.children.filter((c) => c.id !== selectedSpecies.id),
//                   }
//                 : s
//             )
//           );
//         } else {
//           setSpecies((prev) =>
//             prev.filter((s) => s.id.toString() !== selectedSpecies.id.toString())
//           );
//         }
//         setDeleteDialog(false);
//         setSelectedSpecies(null);
//         showToast("success", "Deleted", "Species deleted");
//       } else {
//         showToast("error", "Error", res?.message || "Delete failed");
//       }
//     } catch (e) {
//       console.error(e);
//       showToast("error", "Error", "Delete failed");
//     }
//   };

//   const renderDescription = (text, id) => {
//     if (!text) return <span className="text-500">No description available.</span>;
//     const maxLen = 260;
//     const isLong = text.length > maxLen;
//     const isExpanded = !!expandedMap[id];
//     const truncated = isLong ? text.slice(0, maxLen) + "…" : text;
//     return (
//       <>
//         <p className="species-description m-0">
//           {isExpanded ? text : truncated}
//         </p>
//         {isLong && (
//           <div className="mt-2">
//             <Button
//               label={isExpanded ? "Hide" : "Show more"}
//               className="p-button-text p-button-sm"
//               onClick={() =>
//                 setExpandedMap((p) => ({ ...p, [id]: !isExpanded }))
//               }
//             />
//           </div>
//         )}
//       </>
//     );
//   };

//   const parentActionTemplate = (row) => (
//     <div className="flex gap-2">
//       <Button
//         icon="pi pi-plus"
//         className="p-button-rounded p-button-text"
//         onClick={() => handleAddCategory(row.id)}
//         tooltip="Add Subcategory"
//       />
//       <Button
//         icon="pi pi-eye"
//         className={`p-button-rounded p-button-text ${
//           selectedSpecies && selectedSpecies.id === row.id ? "p-button-info" : ""
//         }`}
//         onClick={() => handleViewSpecies(row)}
//         tooltip="View"
//       />
//     </div>
//   );

//   const childActionTemplate = (row) => (
//     <div className="flex gap-2">
//       <Button
//         icon="pi pi-pencil"
//         className="p-button-rounded p-button-text"
//         onClick={() => handleEditSpecies(row.id)}
//         tooltip="Edit"
//       />
//       <Button
//         icon="pi pi-trash"
//         className="p-button-rounded p-button-text p-button-danger"
//         onClick={() => confirmDelete(row)}
//         tooltip="Delete"
//       />
//       <Button
//         icon="pi pi-eye"
//         className={`p-button-rounded p-button-text ${
//           selectedSpecies && selectedSpecies.id === row.id ? "p-button-info" : ""
//         }`}
//         onClick={() => handleViewSpecies(row)}
//         tooltip="View"
//       />
//     </div>
//   );

//   const actionBodyTemplate = (row) =>
//     row.isParent ? parentActionTemplate(row) : childActionTemplate(row);

//   const rowExpansionTemplate = (data) => (
//     <div className="pl-4 ml-2">
//       {data.children && data.children.length > 0 ? (
//         <DataTable value={data.children} className="p-datatable-sm" showHeaders={false}>
//           <Column field="name" />
//           <Column body={childActionTemplate} style={{ width: "150px" }} />
//         </DataTable>
//       ) : (
//         <div className="p-3 text-center">
//           <i className="pi pi-info-circle mr-2"></i>No subcategories
//         </div>
//       )}
//     </div>
//   );

//   const rowClassName = (row) => ({
//     "is-active-row":
//       !!selectedSpecies &&
//       (selectedSpecies.id === row.id || selectedSpecies.parentId === row.id),
//   });

//   return (
//     <div className="species-page p-4">
//       <Toast ref={toast} />

//       <div className="species-panel">
//         {/* LEFT LIST */}
//         <div>
//           <Card>
//             <div className="flex mb-4">
//               <span className="flex-1 mr-2">
//                 <InputText
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   placeholder="Search species..."
//                   className="w-full"
//                 />
//               </span>
//               <Button
//                 label={isSearchActive ? "Clear" : "Search"}
//                 icon={isSearchActive ? "pi pi-times" : "pi pi-search"}
//                 className={isSearchActive ? "p-button-danger" : ""}
//                 onClick={handleSearch}
//               />
//             </div>

//             <DataTable
//               value={species.filter((s) => s.isParent)}
//               expandedRows={expandedRows}
//               onRowToggle={(e) => setExpandedRows(e.data)}
//               rowExpansionTemplate={rowExpansionTemplate}
//               paginator
//               rows={6}
//               loading={loading}
//               emptyMessage="No species found"
//               className="p-datatable-sm"
//               stripedRows
//               rowClassName={rowClassName}
//             >
//               <Column expander style={{ width: "3em" }} />
//               <Column field="name" header="Species Name" sortable />
//               <Column
//                 body={actionBodyTemplate}
//                 header="Action"
//                 style={{ width: "160px" }}
//               />
//             </DataTable>

//             <div className="flex justify-content-end mt-4">
//               <Button
//                 label="Add Species Category"
//                 icon="pi pi-plus"
//                 onClick={handleAddSpecies}
//               />
//             </div>
//           </Card>
//         </div>

//         {/* RIGHT DETAILS */}
//         <div>
//           {selectedSpecies ? (
//             <Card className="species-card">
//               {/* HERO image */}
//               <div className="species-hero mb-3">
//                 <img
//                   src={getLocalSpeciesImage(selectedSpecies.name)}
//                   alt={selectedSpecies.name}
//                 />
//                 <div className="species-hero-overlay" />
//                 <div className="species-hero-title">
//                   <h2 className="m-0">{selectedSpecies.name}</h2>
//                   <span className="scientific-copy">
//                     <i className="pi pi-leaf" />
//                     <span>{selectedSpecies.scientificName || "—"}</span>
//                     <button
//                       title="Copy scientific name"
//                       onClick={() => {
//                         if (selectedSpecies.scientificName) {
//                           navigator.clipboard.writeText(
//                             selectedSpecies.scientificName
//                           );
//                           showToast(
//                             "success",
//                             "Copied",
//                             "Scientific name copied"
//                           );
//                         }
//                       }}
//                     >
//                       <i className="pi pi-copy" />
//                     </button>
//                   </span>
//                   <div className="species-stats">
//                     <span className="species-chip">
//                       Subcategories: {selectedSpecies.children?.length || 0}
//                     </span>
//                     <span className="species-chip">Type: {selectedSpecies.type}</span>
//                   </div>
//                 </div>
//               </div>

//               <TabView
//                 activeIndex={activeTab}
//                 onTabChange={(e) => setActiveTab(e.index)}
//               >
//                 <TabPanel header="General Info">
//                   {renderDescription(
//                     selectedSpecies.description,
//                     selectedSpecies.id
//                   )}
//                   <div className="mt-3">
//                     <strong>Habitat:</strong> {selectedSpecies.habitat || "No habitat information available."}
//                   </div>
//                   <div className="mt-2">
//                     <strong>Diet:</strong> {selectedSpecies.diet || "No diet information available."}
//                   </div>
//                   <div className="mt-2">
//                     <strong>Classification:</strong>
//                     {selectedSpecies.classification && selectedSpecies.classification.length > 0 ? (
//                       <ul>
//                         {selectedSpecies.classification.map((item, idx) => (
//                           <li key={idx}>{item}</li>
//                         ))}
//                       </ul>
//                     ) : (
//                       <p>No classification information available.</p>
//                     )}
//                   </div>
//                 </TabPanel>

//                 <TabPanel header="Fun Facts">
//                   {selectedSpecies.funFacts && selectedSpecies.funFacts.length > 0 ? (
//                     <ul>
//                       {selectedSpecies.funFacts.map((fact, idx) => (
//                         <li key={idx}>{fact}</li>
//                       ))}
//                     </ul>
//                   ) : (
//                     <p>No fun facts available.</p>
//                   )}
//                 </TabPanel>

//                 <TabPanel header="Natural Distribution">
//                   {selectedSpecies.miniMap && selectedSpecies.miniMap.length > 0 ? (
//                     <MapContainer
//                       center={[selectedSpecies.miniMap[0].lat, selectedSpecies.miniMap[0].lng]}
//                       zoom={3}
//                       scrollWheelZoom={false}
//                       style={{ height: '300px', width: '100%', borderRadius: '12px', marginTop: '1rem' }}
//                     >
//                       <TileLayer
//                         url="https://cartodb-basemaps-a.global.ssl.fastly.net/rastertiles/voyager/{z}/{x}/{y}{r}.png"
//                         attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
//                       />
//                       {selectedSpecies.miniMap.map((point, idx) => (
//                         <Marker key={idx} position={[point.lat, point.lng]}>
//                           <Popup>{point.label}</Popup>
//                         </Marker>
//                       ))}
//                     </MapContainer>
//                   ) : (
//                     <p>No distribution data available.</p>
//                   )}
//                 </TabPanel>

//                 <TabPanel header="Diet Specs">
//                   <div className="sp-table">
//                     <table className="p-datatable-table p-datatable-striped p-datatable-sm">
//                       <thead>
//                         <tr>
//                           <th>Spec</th>
//                           <th>Min</th>
//                           <th>Max</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {(() => {
//                           const spec =
//                             selectedSpecies.dietSpecs ||
//                             (selectedSpecies.parentId
//                               ? DIET_SPECS[
//                                   `${selectedSpecies.parentId}-${selectedSpecies.weightCatId}`
//                                 ]
//                               : null);
//                           if (!spec)
//                             return (
//                               <tr>
//                                 <td colSpan="3" className="text-center p-3">
//                                   No diet specs
//                                 </td>
//                               </tr>
//                             );
//                           const rows = Object.entries(spec);
//                           return rows.map(([k, v]) => {
//                             const pretty = k.replace(/_/g, " ");
//                             return (
//                               <tr key={k}>
//                                 <td style={{ textTransform: "capitalize" }}>
//                                   {pretty}
//                                 </td>
//                                 <td>
//                                   {typeof v === "object"
//                                     ? v.min
//                                     : k.endsWith("_min")
//                                     ? v
//                                     : ""}
//                                 </td>
//                                 <td>
//                                   {typeof v === "object"
//                                     ? v.max
//                                     : k.endsWith("_max")
//                                     ? v
//                                     : ""}
//                                 </td>
//                               </tr>
//                             );
//                           });
//                         })()}
//                       </tbody>
//                     </table>
//                   </div>
//                 </TabPanel>

//                 <TabPanel header="Ingredient Specs">
//                   <div className="sp-table">
//                     {(() => {
//                       const list =
//                         selectedSpecies.ingredients ||
//                         (selectedSpecies.parentId
//                           ? INGREDIENT_SPECS[
//                               `${selectedSpecies.parentId}-${selectedSpecies.weightCatId}`
//                             ]
//                           : null);
//                       if (!list?.length) {
//                         return (
//                           <div className="p-3 text-center">
//                             No ingredient specs
//                           </div>
//                         );
//                       }
//                       return (
//                         <table className="p-datatable-table p-datatable-striped p-datatable-sm">
//                           <thead>
//                             <tr>
//                               <th>Ingredient</th>
//                               <th>Min</th>
//                               <th>Max</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {list.map((row, i) => (
//                               <tr key={i}>
//                                 <td>{row.ingredient_name}</td>
//                                 <td>{row.min_value ?? "—"}</td>
//                                 <td>{row.max_value ?? "—"}</td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       );
//                     })()}
//                   </div>
//                 </TabPanel>

//                 <TabPanel header="Nutritional Values">
//                   <NutritionalValuesForm
//                     speciesId={selectedSpecies.id}
//                     onSaved={() => showToast("success", "Saved", "Nutritional values saved locally")}
//                   />
//                 </TabPanel>
//               </TabView>

//               <div className="flex gap-2 mt-3 sp-actions-sticky">
//                 {!selectedSpecies.isParent && (
//                   <>
//                     <Button
//                       label="Edit"
//                       icon="pi pi-pencil"
//                       onClick={() => handleEditSpecies(selectedSpecies.id)}
//                     />
//                     <Button
//                       label="Delete"
//                       icon="pi pi-trash"
//                       className="p-button-danger"
//                       onClick={() => confirmDelete(selectedSpecies)}
//                     />
//                   </>
//                 )}
//               </div>
//             </Card>
//           ) : (
//             <Card>
//               <div className="flex flex-column align-items-center justify-content-center p-5">
//                 <i
//                   className="pi pi-image text-5xl mb-3"
//                   style={{ color: "var(--primary-color)" }}
//                 ></i>
//                 <h3>Species Details</h3>
//                 <p className="text-center line-height-3">
//                   Select a species on the left to view images, general info, and
//                   specs.
//                 </p>
//               </div>
//             </Card>
//           )}
//         </div>
//       </div>

//       {/* Delete dialog */}
//       <Dialog
//         visible={deleteDialog}
//         style={{ width: 450 }}
//         header="Confirm Delete"
//         modal
//         onHide={hideDeleteDialog}
//         footer={
//           <>
//             <Button
//               label="No"
//               icon="pi pi-times"
//               className="p-button-text"
//               onClick={hideDeleteDialog}
//             />
//             <Button
//               label="Yes"
//               icon="pi pi-check"
//               className="p-button-danger"
//               onClick={deleteSpeciesItem}
//             />
//           </>
//         }
//       >
//         <div className="flex align-items-center">
//           <i className="pi pi-exclamation-triangle mr-2" />
//           <span>Delete this species?</span>
//         </div>
//       </Dialog>
//     </div>
//   );
// };

// export default SpeciesPage;


// // frontend/src/pages/SpeciesPage.js
// import React, { useState, useEffect, useRef, useCallback } from "react";
// import { useNavigate } from "react-router";
// import { InputText } from "primereact/inputtext";
// import { Button } from "primereact/button";
// import { DataTable } from "primereact/datatable";
// import { Column } from "primereact/column";
// import { Card } from "primereact/card";
// import { TabView, TabPanel } from "primereact/tabview";
// import { Dialog } from "primereact/dialog";
// import { Toast } from "primereact/toast";
// import { useAuth } from "@clerk/clerk-react";
// import "../styles/species.css";
// import NutritionalValuesForm from "../components/NutritionalValuesForm";
// import greenlipAbaloneImg from "../assets/images/GreenlipAbaloneMeat.png";

// // Services
// import {
//   getAllSpecies,
//   deleteSpecies,
//   searchSpecies,
// } from "../services/speciesService";


// const buildImageMap = () => {
//   const map = {};

//   try {
   
//     const modules = import.meta.glob("../assets/images/*.{webp,jpg,jpeg,png}", {
//       eager: true,
//     });
//     Object.keys(modules).forEach((path) => {
//       const key = path.split("/").pop().toLowerCase();
//       const mod = modules[path];
//       map[key] = mod && mod.default ? mod.default : mod;
//     });
//   } catch (_) {
//   }

//   try {
//     const req = require.context(
//       "../assets/images",
//       false,
//       /\.(webp|jpe?g|png)$/i
//     );
//     req.keys().forEach((k) => {
//       const key = k.replace("./", "").toLowerCase();
//       map[key] = req(k);
//     });
//   } catch (_) {
//   }

//   return map;
// };

// const imageMap = buildImageMap();

// const fallbackImg =
//   imageMap["marine.jpg"] ||
//   imageMap["marine.webp"] ||
//   imageMap["marine.png"] ||
//   null;

// const manualImageMap = {
//   "Greenlip abalone": greenlipAbaloneImg,
// };

// const normalize = (s) =>
//   s
//     .toLowerCase()
//     .replace(/’/g, "'")
//     .replace(/[^a-z0-9\s\-]/g, "")
//     .replace(/\s+/g, " ")
//     .trim();

// const variantsFor = (name) => {
//   const n = normalize(name);
//   const withHyphen = n.replace(/\s+/g, "-"); // "atlantic-salmon"
//   const withSpace = n;                        // "atlantic salmon"
//   const raw = name.toLowerCase();             // "Atlantic-Salmon" etc

//   const exts = [".webp", ".jpg", ".jpeg", ".png"];
//   const bases = [withHyphen, withSpace, raw];

//   const files = [];
//   bases.forEach((b) => exts.forEach((e) => files.push(`${b}${e}`)));
//   return files;
// };

// const getLocalSpeciesImage = (speciesName) => {
//   if (manualImageMap[speciesName]) return manualImageMap[speciesName];

//   const candidates = variantsFor(speciesName);
//   for (const c of candidates) {
//     const hit = imageMap[c];
//     if (hit) return hit;
//   }

//   return fallbackImg;
// };



// const WEIGHT_CATEGORIES = {
//   1: "Nursery (<350 g)",
//   2: "Grower (350-1000 g)",
//   3: "Large (1000+ g)",
//   4: "Nursery (0-5 g)",
//   5: "Grower (5-15 g)",
//   6: "Large (15-30+ g)",
// };

// const DIET_SPECS = {
//   "1-1": {
//     protein_min: 46,
//     protein_max: 52,
//     lipid_min: 20,
//     lipid_max: 24,
//     gross_energy_min: 20,
//     gross_energy_max: 23,
//     phosphorus_min: 1,
//     phosphorus_max: 2,
//     lcPUFA_min: 2,
//     lcPUFA_max: 4,
//   },
//   "1-2": {
//     protein_min: 40,
//     protein_max: 46,
//     lipid_min: 24,
//     lipid_max: 30,
//     gross_energy_min: 23,
//     gross_energy_max: 26,
//     phosphorus_min: 1,
//     phosphorus_max: 2,
//     lcPUFA_min: 1,
//     lcPUFA_max: 3,
//   },
//   "1-3": {
//     protein_min: 36,
//     protein_max: 42,
//     lipid_min: 30,
//     lipid_max: 38,
//     gross_energy_min: 24,
//     gross_energy_max: 28,
//     phosphorus_min: 0.5,
//     phosphorus_max: 1.5,
//     lcPUFA_min: 0,
//     lcPUFA_max: 2,
//   },
//   "2-1": {
//     protein_min: 50,
//     protein_max: 55,
//     lipid_min: 10,
//     lipid_max: 15,
//     gross_energy_min: 18,
//     gross_energy_max: 19,
//     phosphorus_min: 1,
//   },
//   "2-2": { protein_min: 45, protein_max: 50, lipid_min: 15, lipid_max: 20 },
//   "2-3": {
//     protein_min: 40,
//     protein_max: 45,
//     lipid_min: 20,
//     lipid_max: 25,
//     gross_energy_min: 20,
//     gross_energy_max: 22,
//     phosphorus_min: 0.8,
//   },
// };

// const INGREDIENT_SPECS = {
//   "1-1": [
//     { ingredient_name: "Fishmeal (anchovy)", min_value: 30, max_value: 50 },
//     { ingredient_name: "Poultry meal", min_value: 0, max_value: 15 },
//     { ingredient_name: "Wheat flour", min_value: 10, max_value: 100 },
//   ],
//   "1-2": [
//     { ingredient_name: "Fishmeal (anchovy)", min_value: 15, max_value: 50 },
//     { ingredient_name: "Poultry meal", min_value: 0, max_value: 15 },
//     { ingredient_name: "Wheat flour", min_value: 10, max_value: 100 },
//   ],
//   "1-3": [
//     { ingredient_name: "Fishmeal (anchovy)", min_value: 5, max_value: 50 },
//     { ingredient_name: "Poultry meal", min_value: 0, max_value: 15 },
//     { ingredient_name: "Wheat flour", min_value: 15, max_value: 100 },
//   ],
//   "2-1": [
//     { ingredient_name: "Fishmeal (anchovy)", min_value: 15, max_value: 30 },
//     { ingredient_name: "Fish oil (Menhaden)", min_value: 4, max_value: null },
//   ],
// };


// const SpeciesPage = () => {
//   const navigate = useNavigate();
//   const toast = useRef(null);
//   const { getToken } = useAuth();

//   const [species, setSpecies] = useState([]);
//   const [expandedRows, setExpandedRows] = useState(null);
//   const [isSearchActive, setIsSearchActive] = useState(false);
//   const [selectedSpecies, setSelectedSpecies] = useState(null);
//   const [activeTab, setActiveTab] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [deleteDialog, setDeleteDialog] = useState(false);
//   const [expandedMap, setExpandedMap] = useState({}); // Show more/less for description

//   const showToast = (severity, summary, detail, life = 3000) =>
//     toast.current?.show({ severity, summary, detail, life });

//   const transformApiToFrontend = (apiData) => {
//     if (!apiData || !Array.isArray(apiData)) return [];
//     const speciesMap = {};
//     apiData.forEach((item) => {
//       const id = item.id;
//       if (!speciesMap[id]) {
//         speciesMap[id] = {
//           id,
//           name: item.common_name,
//           scientificName: item.scientific_name,
//           type: "Fish",
//           isParent: true,
//           description: item.general_info || "",
//           children: [],
//         };
//       }

//       for (let wcId = 1; wcId <= 6; wcId++) {
//         const k = `${id}-${wcId}`;
//         if (DIET_SPECS[k]) {
//           speciesMap[id].children.push({
//             id: `${id}-${wcId}`,
//             name: `${item.common_name} - ${WEIGHT_CATEGORIES[wcId]}`,
//             scientificName: item.scientific_name,
//             type: "Lifestage",
//             parentId: id,
//             weightCatId: wcId,
//             description: item.general_info || "",
//             dietSpecs: DIET_SPECS[k],
//             ingredients: INGREDIENT_SPECS[k] || [],
//           });
//         }
//       }
//     });
//     return Object.values(speciesMap);
//   };

//   const fetchSpecies = useCallback(async () => {
//     try {
//       setLoading(true);
//       const token = await getToken();
//       const response = await getAllSpecies(token);
//       if (response?.success) {
//         setSpecies(transformApiToFrontend(response.data));
//       } else {
//         showToast("error", "Error", "Failed to fetch species");
//       }
//     } catch (e) {
//       console.error(e);
//       showToast("error", "Error", "Failed to fetch species");
//     } finally {
//       setLoading(false);
//     }
//   }, [getToken]);

//   useEffect(() => {
//     fetchSpecies();
//   }, [fetchSpecies]);

//   const handleSearch = async () => {
//     if (isSearchActive) {
//       setSearchTerm("");
//       setIsSearchActive(false);
//       fetchSpecies();
//       return;
//     }
//     if (!searchTerm.trim()) {
//       fetchSpecies();
//       return;
//     }
//     try {
//       setLoading(true);
//       const token = await getToken();
//       const response = await searchSpecies(token, searchTerm);
//       if (response?.success) {
//         setSpecies(transformApiToFrontend(response.data));
//         setIsSearchActive(true);
//       } else {
//         showToast("error", "Error", "Failed to search species");
//       }
//     } catch (e) {
//       console.error(e);
//       showToast("error", "Error", "Failed to search species");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleViewSpecies = (row) => {
//     setSelectedSpecies(row);
//     setActiveTab(0);
//   };
//   const handleAddSpecies = () => navigate("/add-species");
//   const handleAddCategory = (parentId) => navigate(`/add-species?parentId=${parentId}`);
//   const handleEditSpecies = (id) => navigate(`/add-species/${id}`);

//   const confirmDelete = (row) => {
//     setSelectedSpecies(row);
//     setDeleteDialog(true);
//   };
//   const hideDeleteDialog = () => setDeleteDialog(false);

//   const deleteSpeciesItem = async () => {
//     try {
//       const token = await getToken();
//       const idToDelete = selectedSpecies.parentId
//         ? String(selectedSpecies.parentId)
//         : String(selectedSpecies.id);
//       const res = await deleteSpecies(token, idToDelete);
//       if (res?.success) {
//         if (selectedSpecies.parentId) {
//           setSpecies((prev) =>
//             prev.map((s) =>
//               s.id.toString() === selectedSpecies.parentId.toString()
//                 ? {
//                     ...s,
//                     children: s.children.filter((c) => c.id !== selectedSpecies.id),
//                   }
//                 : s
//             )
//           );
//         } else {
//           setSpecies((prev) =>
//             prev.filter((s) => s.id.toString() !== selectedSpecies.id.toString())
//           );
//         }
//         setDeleteDialog(false);
//         setSelectedSpecies(null);
//         showToast("success", "Deleted", "Species deleted");
//       } else {
//         showToast("error", "Error", res?.message || "Delete failed");
//       }
//     } catch (e) {
//       console.error(e);
//       showToast("error", "Error", "Delete failed");
//     }
//   };

//   const renderDescription = (text, id) => {
//     if (!text) return <span className="text-500">No description available.</span>;
//     const maxLen = 260;
//     const isLong = text.length > maxLen;
//     const isExpanded = !!expandedMap[id];
//     const truncated = isLong ? text.slice(0, maxLen) + "…" : text;
//     return (
//       <>
//         <p className="species-description m-0">
//           {isExpanded ? text : truncated}
//         </p>
//         {isLong && (
//           <div className="mt-2">
//             <Button
//               label={isExpanded ? "Hide" : "Show more"}
//               className="p-button-text p-button-sm"
//               onClick={() =>
//                 setExpandedMap((p) => ({ ...p, [id]: !isExpanded }))
//               }
//             />
//           </div>
//         )}
//       </>
//     );
//   };

//   const parentActionTemplate = (row) => (
//     <div className="flex gap-2">
//       <Button
//         icon="pi pi-plus"
//         className="p-button-rounded p-button-text"
//         onClick={() => handleAddCategory(row.id)}
//         tooltip="Add Subcategory"
//       />
//       <Button
//         icon="pi pi-eye"
//         className={`p-button-rounded p-button-text ${
//           selectedSpecies && selectedSpecies.id === row.id ? "p-button-info" : ""
//         }`}
//         onClick={() => handleViewSpecies(row)}
//         tooltip="View"
//       />
//     </div>
//   );

//   const childActionTemplate = (row) => (
//     <div className="flex gap-2">
//       <Button
//         icon="pi pi-pencil"
//         className="p-button-rounded p-button-text"
//         onClick={() => handleEditSpecies(row.id)}
//         tooltip="Edit"
//       />
//       <Button
//         icon="pi pi-trash"
//         className="p-button-rounded p-button-text p-button-danger"
//         onClick={() => confirmDelete(row)}
//         tooltip="Delete"
//       />
//       <Button
//         icon="pi pi-eye"
//         className={`p-button-rounded p-button-text ${
//           selectedSpecies && selectedSpecies.id === row.id ? "p-button-info" : ""
//         }`}
//         onClick={() => handleViewSpecies(row)}
//         tooltip="View"
//       />
//     </div>
//   );

//   const actionBodyTemplate = (row) =>
//     row.isParent ? parentActionTemplate(row) : childActionTemplate(row);

//   const rowExpansionTemplate = (data) => (
//     <div className="pl-4 ml-2">
//       {data.children && data.children.length > 0 ? (
//         <DataTable value={data.children} className="p-datatable-sm" showHeaders={false}>
//           <Column field="name" />
//           <Column body={childActionTemplate} style={{ width: "150px" }} />
//         </DataTable>
//       ) : (
//         <div className="p-3 text-center">
//           <i className="pi pi-info-circle mr-2"></i>No subcategories
//         </div>
//       )}
//     </div>
//   );

//   const rowClassName = (row) => ({
//     "is-active-row":
//       !!selectedSpecies &&
//       (selectedSpecies.id === row.id || selectedSpecies.parentId === row.id),
//   });

//   return (
//     <div className="species-page p-4">
//       <Toast ref={toast} />

//       <div className="species-panel">
//         {/* LEFT LIST */}
//         <div>
//           <Card>
//             <div className="flex mb-4">
//               <span className="flex-1 mr-2">
//                 <InputText
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   placeholder="Search species..."
//                   className="w-full"
//                 />
//               </span>
//               <Button
//                 label={isSearchActive ? "Clear" : "Search"}
//                 icon={isSearchActive ? "pi pi-times" : "pi pi-search"}
//                 className={isSearchActive ? "p-button-danger" : ""}
//                 onClick={handleSearch}
//               />
//             </div>

//             <DataTable
//               value={species.filter((s) => s.isParent)}
//               expandedRows={expandedRows}
//               onRowToggle={(e) => setExpandedRows(e.data)}
//               rowExpansionTemplate={rowExpansionTemplate}
//               paginator
//               rows={6}
//               loading={loading}
//               emptyMessage="No species found"
//               className="p-datatable-sm"
//               stripedRows
//               rowClassName={rowClassName}
//             >
//               <Column expander style={{ width: "3em" }} />
//               <Column field="name" header="Species Name" sortable />
//               <Column
//                 body={actionBodyTemplate}
//                 header="Action"
//                 style={{ width: "160px" }}
//               />
//             </DataTable>

//             <div className="flex justify-content-end mt-4">
//               <Button
//                 label="Add Species Category"
//                 icon="pi pi-plus"
//                 onClick={handleAddSpecies}
//               />
//             </div>
//           </Card>
//         </div>

//         {/* RIGHT DETAILS */}
//         <div>
//           {selectedSpecies ? (
//             <Card className="species-card">
//               {/* HERO image */}
//               <div className="species-hero mb-3">
//                 <img
//                   src={getLocalSpeciesImage(selectedSpecies.name)}
//                   alt={selectedSpecies.name}
//                 />
//                 <div className="species-hero-overlay" />
//                 <div className="species-hero-title">
//                   <h2 className="m-0">{selectedSpecies.name}</h2>
//                   <span className="scientific-copy">
//                     <i className="pi pi-leaf" />
//                     <span>{selectedSpecies.scientificName || "—"}</span>
//                     <button
//                       title="Copy scientific name"
//                       onClick={() => {
//                         if (selectedSpecies.scientificName) {
//                           navigator.clipboard.writeText(
//                             selectedSpecies.scientificName
//                           );
//                           showToast(
//                             "success",
//                             "Copied",
//                             "Scientific name copied"
//                           );
//                         }
//                       }}
//                     >
//                       <i className="pi pi-copy" />
//                     </button>
//                   </span>
//                   <div className="species-stats">
//                     <span className="species-chip">
//                       Subcategories: {selectedSpecies.children?.length || 0}
//                     </span>
//                     <span className="species-chip">Type: {selectedSpecies.type}</span>
//                   </div>
//                 </div>
//               </div>

//               <TabView
//                 activeIndex={activeTab}
//                 onTabChange={(e) => setActiveTab(e.index)}
//               >
//                 <TabPanel header="General Info">
//                   {renderDescription(
//                     selectedSpecies.description,
//                     selectedSpecies.id
//                   )}
//                 </TabPanel>

//                 <TabPanel header="Diet Specs">
//                   <div className="sp-table">
//                     <table className="p-datatable-table p-datatable-striped p-datatable-sm">
//                       <thead>
//                         <tr>
//                           <th>Spec</th>
//                           <th>Min</th>
//                           <th>Max</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {(() => {
//                           const spec =
//                             selectedSpecies.dietSpecs ||
//                             (selectedSpecies.parentId
//                               ? DIET_SPECS[
//                                   `${selectedSpecies.parentId}-${selectedSpecies.weightCatId}`
//                                 ]
//                               : null);
//                           if (!spec)
//                             return (
//                               <tr>
//                                 <td colSpan="3" className="text-center p-3">
//                                   No diet specs
//                                 </td>
//                               </tr>
//                             );
//                           const rows = Object.entries(spec);
//                           return rows.map(([k, v]) => {
//                             const pretty = k.replace(/_/g, " ");
//                             return (
//                               <tr key={k}>
//                                 <td style={{ textTransform: "capitalize" }}>
//                                   {pretty}
//                                 </td>
//                                 <td>
//                                   {typeof v === "object"
//                                     ? v.min
//                                     : k.endsWith("_min")
//                                     ? v
//                                     : ""}
//                                 </td>
//                                 <td>
//                                   {typeof v === "object"
//                                     ? v.max
//                                     : k.endsWith("_max")
//                                     ? v
//                                     : ""}
//                                 </td>
//                               </tr>
//                             );
//                           });
//                         })()}
//                       </tbody>
//                     </table>
//                   </div>
//                 </TabPanel>

//                 <TabPanel header="Ingredient Specs">
//                   <div className="sp-table">
//                     {(() => {
//                       const list =
//                         selectedSpecies.ingredients ||
//                         (selectedSpecies.parentId
//                           ? INGREDIENT_SPECS[
//                               `${selectedSpecies.parentId}-${selectedSpecies.weightCatId}`
//                             ]
//                           : null);
//                       if (!list?.length) {
//                         return (
//                           <div className="p-3 text-center">
//                             No ingredient specs
//                           </div>
//                         );
//                       }
//                       return (
//                         <table className="p-datatable-table p-datatable-striped p-datatable-sm">
//                           <thead>
//                             <tr>
//                               <th>Ingredient</th>
//                               <th>Min</th>
//                               <th>Max</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {list.map((row, i) => (
//                               <tr key={i}>
//                                 <td>{row.ingredient_name}</td>
//                                 <td>{row.min_value ?? "—"}</td>
//                                 <td>{row.max_value ?? "—"}</td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       );
//                     })()}
//                   </div>
//                 </TabPanel>
//                 <TabPanel header="Nutritional Values">
//                   <NutritionalValuesForm
//                     speciesId={selectedSpecies.id}
//                     onSaved={() => showToast("success", "Saved", "Nutritional values saved locally")}
//                     />
//                 </TabPanel>
//               </TabView>

//               <div className="flex gap-2 mt-3 sp-actions-sticky">
//                 {!selectedSpecies.isParent && (
//                   <>
//                     <Button
//                       label="Edit"
//                       icon="pi pi-pencil"
//                       onClick={() => handleEditSpecies(selectedSpecies.id)}
//                     />
//                     <Button
//                       label="Delete"
//                       icon="pi pi-trash"
//                       className="p-button-danger"
//                       onClick={() => confirmDelete(selectedSpecies)}
//                     />
//                   </>
//                 )}
//               </div>
//             </Card>
//           ) : (
//             <Card>
//               <div className="flex flex-column align-items-center justify-content-center p-5">
//                 <i
//                   className="pi pi-image text-5xl mb-3"
//                   style={{ color: "var(--primary-color)" }}
//                 ></i>
//                 <h3>Species Details</h3>
//                 <p className="text-center line-height-3">
//                   Select a species on the left to view images, general info, and
//                   specs.
//                 </p>
//               </div>
//             </Card>
//           )}
//         </div>
//       </div>

//       {/* Delete dialog */}
//       <Dialog
//         visible={deleteDialog}
//         style={{ width: 450 }}
//         header="Confirm Delete"
//         modal
//         onHide={hideDeleteDialog}
//         footer={
//           <>
//             <Button
//               label="No"
//               icon="pi pi-times"
//               className="p-button-text"
//               onClick={hideDeleteDialog}
//             />
//             <Button
//               label="Yes"
//               icon="pi pi-check"
//               className="p-button-danger"
//               onClick={deleteSpeciesItem}
//             />
//           </>
//         }
//       >
//         <div className="flex align-items-center">
//           <i className="pi pi-exclamation-triangle mr-2" />
//           <span>Delete this species?</span>
//         </div>
//       </Dialog>
//     </div>
//   );
// };

// export default SpeciesPage;
