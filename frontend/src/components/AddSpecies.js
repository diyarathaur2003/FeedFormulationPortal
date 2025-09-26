import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { createSpeciesWithSpecs } from "../services/speciesService";

import { Card } from "primereact/card";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";
import { InputTextarea } from "primereact/inputtextarea";
import { Divider } from "primereact/divider";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Toast } from "primereact/toast";
import { Tag } from "primereact/tag";

const toNumberOrNull = (v) => (v == null ? null : (Number.isFinite(+v) ? +v : null));
const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2));

const AddSpecies = () => {
  const [formData, setFormData] = useState({
    common_name: "",
    scientific_name: "",
    source: "",
    general_info: "",
  });

  const [dietSpecs, setDietSpecs] = useState({
    protein_min: null, protein_max: null,
    gross_energy_min: null, gross_energy_max: null,
    lipid_min: null, lipid_max: null,
    phosphorus_min: null, phosphorus_max: null,
    lcPUFA_min: null, lcPUFA_max: null,
  });

  const [ingredientRows, setIngredientRows] = useState([]);

  const [loading, setLoading] = useState(false);

  const { getToken } = useAuth();
  const navigate = useNavigate();
  const toast = useRef(null);
  const notify = (severity, summary, detail) =>
    toast.current?.show({ severity, summary, detail, life: 2300 });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleDietChange = (name, value) => {
    setDietSpecs((p) => ({ ...p, [name]: value ?? null }));
  };

  const addIngredientRow = () =>
    setIngredientRows((rows) => [
      ...rows,
      {
        id: uid(),
        name: "",
        nursery_min: null, nursery_max: null,
        grower_min: null,  grower_max: null,
        large_min: null,   large_max: null,
      },
    ]);

  const updateIngredientRow = (rowId, key, value) =>
    setIngredientRows((rows) =>
      rows.map((r) => (r.id === rowId ? { ...r, [key]: value ?? null } : r))
    );

  const removeIngredientRow = (rowId) =>
    setIngredientRows((rows) => rows.filter((r) => r.id !== rowId));

  const validate = () => {
    if (!formData.common_name.trim()) {
      notify("warn", "Missing field", "Common name is required.");
      return false;
    }
    if (!formData.scientific_name.trim()) {
      notify("warn", "Missing field", "Scientific name is required.");
      return false;
    }

    const pairs = [
      ["protein_min", "protein_max", "Protein %"],
      ["gross_energy_min", "gross_energy_max", "Energy (kcal/kg)"],
      ["lipid_min", "lipid_max", "Lipid %"],
      ["phosphorus_min", "phosphorus_max", "Phosphorus %"],
      ["lcPUFA_min", "lcPUFA_max", "lcPUFA %"],
    ];
    for (const [lo, hi, label] of pairs) {
      const a = dietSpecs[lo];
      const b = dietSpecs[hi];
      if (a != null && b != null && a > b) {
        notify("warn", "Range error", `${label}: Min should be ≤ Max.`);
        return false;
      }
    }

    for (const r of ingredientRows) {
      if (!r.name?.trim()) {
        notify("warn", "Ingredient name", "Every ingredient row needs a name.");
        return false;
      }
      const catPairs = [
        ["nursery_min", "nursery_max", "Nursery %"],
        ["grower_min", "grower_max", "Grower %"],
        ["large_min", "large_max", "Large %"],
      ];
      for (const [lo, hi, label] of catPairs) {
        const a = r[lo]; const b = r[hi];
        if (a != null && b != null && a > b) {
          notify("warn", "Range error", `${r.name}: ${label} min ≤ max.`);
          return false;
        }
      }
    }

    return true;
  };

  const buildPayload = () => ({
    species: { ...formData },
    dietSpecifications: {
      protein_min: toNumberOrNull(dietSpecs.protein_min),
      protein_max: toNumberOrNull(dietSpecs.protein_max),
      gross_energy_min: toNumberOrNull(dietSpecs.gross_energy_min),
      gross_energy_max: toNumberOrNull(dietSpecs.gross_energy_max),
      lipid_min: toNumberOrNull(dietSpecs.lipid_min),
      lipid_max: toNumberOrNull(dietSpecs.lipid_max),
      phosphorus_min: toNumberOrNull(dietSpecs.phosphorus_min),
      phosphorus_max: toNumberOrNull(dietSpecs.phosphorus_max),
      lcPUFA_min: toNumberOrNull(dietSpecs.lcPUFA_min),
      lcPUFA_max: toNumberOrNull(dietSpecs.lcPUFA_max),
    },
    ingredientSpecifications: ingredientRows.map((r) => ({
      name: r.name.trim(),
      nursery_min: toNumberOrNull(r.nursery_min),
      nursery_max: toNumberOrNull(r.nursery_max),
      grower_min: toNumberOrNull(r.grower_min),
      grower_max: toNumberOrNull(r.grower_max),
      large_min: toNumberOrNull(r.large_min),
      large_max: toNumberOrNull(r.large_max),
    })),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const token = await getToken();
      const payload = buildPayload();
      await createSpeciesWithSpecs(token, payload);
      notify("success", "Success", "Species added.");
      setTimeout(() => navigate("/view-species"), 800);
    } catch (err) {
      const detail =
        err?.response?.data?.message ||
        err?.message ||
        "Could not add species.";
      notify("error", "Failed", detail);
    } finally {
      setLoading(false);
    }
  };

  const NutrientInput = ({ name, label, suffix = "", min = 0, max = 999999 }) => (
    <span className="p-inputgroup">
      <span className="p-inputgroup-addon">{label}</span>
      <InputNumber
        value={dietSpecs[name]}
        onValueChange={(e) => handleDietChange(name, e.value)}
        inputId={name}
        mode="decimal"
        min={min}
        max={max}
        useGrouping={false}
        placeholder="—"
        className="w-full"
        suffix={suffix}
      />
    </span>
  );

  const Percent = ({ value, onChange, id }) => (
    <InputNumber
      value={value}
      onValueChange={(e) => onChange(e.value)}
      inputId={id}
      mode="decimal"
      min={0}
      max={100}
      maxFractionDigits={2}
      suffix=" %"
      useGrouping={false}
      placeholder="—"
      className="w-full"
    />
  );

  const isValidBasic = formData.common_name.trim() && formData.scientific_name.trim();

  return (
    <div className="p-4 md:p-5">
      <Toast ref={toast} position="top-right" />

      <div className="flex align-items-center gap-2 mb-3">
        <i className="pi pi-plus-circle" />
        <h2 className="m-0">Add New Species</h2>
        {formData.common_name && (
          <Tag value={formData.common_name} severity="info" className="ml-2" />
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="mb-4 shadow-1">
          <div className="grid formgrid p-fluid">
            <div className="field col-12 md:col-6">
              <label className="font-medium mb-2 block">Common name *</label>
              <InputText
                name="common_name"
                value={formData.common_name}
                onChange={handleChange}
                placeholder="e.g., Barramundi"
              />
            </div>
            <div className="field col-12 md:col-6">
              <label className="font-medium mb-2 block">Scientific name *</label>
              <InputText
                name="scientific_name"
                value={formData.scientific_name}
                onChange={handleChange}
                placeholder="e.g., Lates calcarifer"
              />
            </div>
            <div className="field col-12 md:col-6">
              <label className="font-medium mb-2 block">Source</label>
              <InputText
                name="source"
                value={formData.source}
                onChange={handleChange}
                placeholder="Water: Fresh/Brackish/Marine; Culture; Region"
              />
            </div>
            <div className="field col-12">
              <label className="font-medium mb-2 block">General info</label>
              <InputTextarea
                name="general_info"
                value={formData.general_info}
                onChange={handleChange}
                autoResize
                rows={3}
                placeholder="Notes, habitat, farming stage, etc."
              />
            </div>
          </div>
        </Card>

        <Card className="mb-4 shadow-1">
          <div className="flex align-items-center justify-content-between mb-2">
            <h3 className="m-0">Diet Specifications</h3>
            <span className="text-500 text-sm">Enter ranges as Min/Max where available</span>
          </div>
          <Divider className="my-2" />
          <div className="grid">
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="protein_min" label="Protein Min" suffix=" %" /></div>
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="protein_max" label="Protein Max" suffix=" %" /></div>
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="gross_energy_min" label="Energy Min" suffix=" kcal/kg" /></div>
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="gross_energy_max" label="Energy Max" suffix=" kcal/kg" /></div>
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="lipid_min" label="Lipid Min" suffix=" %" /></div>
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="lipid_max" label="Lipid Max" suffix=" %" /></div>
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="phosphorus_min" label="Phosphorus Min" suffix=" %" /></div>
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="phosphorus_max" label="Phosphorus Max" suffix=" %" /></div>
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="lcPUFA_min" label="lcPUFA Min" suffix=" %" /></div>
            <div className="col-12 md:col-6 lg:col-4 mb-3"><NutrientInput name="lcPUFA_max" label="lcPUFA Max" suffix=" %" /></div>
          </div>
        </Card>

        <Card className="mb-4 shadow-1">
          <div className="flex align-items-center justify-content-between">
            <h3 className="m-0">Ingredient Specifications</h3>
            <Button label="Add Ingredient" icon="pi pi-plus" onClick={addIngredientRow} type="button" size="small" />
          </div>
          <Divider className="my-2" />
          <DataTable value={ingredientRows} emptyMessage="No ingredients added yet">
            <Column
              header="Ingredient"
              body={(row) => (
                <InputText
                  value={row.name}
                  onChange={(e) => updateIngredientRow(row.id, "name", e.target.value)}
                  placeholder="Ingredient name"
                  className="w-full"
                />
              )}
              style={{ minWidth: 220 }}
            />
            <Column header="Nursery Min" body={(row) => (
              <Percent value={row.nursery_min} onChange={(v) => updateIngredientRow(row.id, "nursery_min", v)} />
            )} style={{ width: 140 }} />
            <Column header="Nursery Max" body={(row) => (
              <Percent value={row.nursery_max} onChange={(v) => updateIngredientRow(row.id, "nursery_max", v)} />
            )} style={{ width: 140 }} />
            <Column header="Grower Min" body={(row) => (
              <Percent value={row.grower_min} onChange={(v) => updateIngredientRow(row.id, "grower_min", v)} />
            )} style={{ width: 140 }} />
            <Column header="Grower Max" body={(row) => (
              <Percent value={row.grower_max} onChange={(v) => updateIngredientRow(row.id, "grower_max", v)} />
            )} style={{ width: 140 }} />
            <Column header="Large Min" body={(row) => (
              <Percent value={row.large_min} onChange={(v) => updateIngredientRow(row.id, "large_min", v)} />
            )} style={{ width: 140 }} />
            <Column header="Large Max" body={(row) => (
              <Percent value={row.large_max} onChange={(v) => updateIngredientRow(row.id, "large_max", v)} />
            )} style={{ width: 140 }} />
            <Column header=" " body={(row) => (
              <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => removeIngredientRow(row.id)} aria-label="Remove ingredient" />
            )} style={{ width: 70 }} />
          </DataTable>
        </Card>

        <div className="flex gap-2 justify-content-end">
          <Button type="button" label="Cancel" icon="pi pi-times" className="p-button-text" onClick={() => navigate("/view-species")} disabled={loading} />
          <Button type="submit" label={loading ? "Submitting..." : "Add Species"} icon={loading ? "pi pi-spin pi-spinner" : "pi pi-check"} disabled={loading || !isValidBasic} />
        </div>
      </form>
    </div>
  );
};

export default AddSpecies;
