// frontend/src/components/NutritionalValuesForm.js
import React, { useEffect, useState } from "react";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";
import { Card } from "primereact/card";


const defaultValues = {
  energy_kcal: null,
  protein_g: null,
  fat_g: null,
  carbs_g: null,
  fiber_g: null,
  moisture_g: null,
  ash_g: null,
};

const NutritionalValuesForm = ({ speciesId, onSaved }) => {
  const storageKey = `nutritionValues_${speciesId}`;
  const [values, setValues] = useState(defaultValues);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setValues({ ...defaultValues, ...JSON.parse(raw) });
      else setValues(defaultValues);
    } catch {
      setValues(defaultValues);
    }
  }, [storageKey]);

  const updateField = (key, val) => setValues((p) => ({ ...p, [key]: val }));

  const handleSave = () => {
    localStorage.setItem(storageKey, JSON.stringify(values));
    onSaved?.(values);
  };

  const handleClear = () => {
    localStorage.removeItem(storageKey);
    setValues(defaultValues);
    onSaved?.(defaultValues);
  };

  return (
    <div className="p-fluid">
      <Card className="mb-3" title="Enter values">
        <div className="p-grid p-formgrid">
          <div className="p-field p-col-12 p-md-6">
            <label className="block mb-2">Energy (kcal/100g)</label>
            <InputNumber value={values.energy_kcal} onValueChange={(e) => updateField("energy_kcal", e.value)} mode="decimal" min={0} placeholder="e.g. 400" useGrouping={false} inputClassName="w-full" />
          </div>
          <div className="p-field p-col-12 p-md-6">
            <label className="block mb-2">Protein (g/100g)</label>
            <InputNumber value={values.protein_g} onValueChange={(e) => updateField("protein_g", e.value)} mode="decimal" min={0} placeholder="e.g. 20" useGrouping={false} inputClassName="w-full" />
          </div>
          <div className="p-field p-col-12 p-md-6">
            <label className="block mb-2">Fat (g/100g)</label>
            <InputNumber value={values.fat_g} onValueChange={(e) => updateField("fat_g", e.value)} mode="decimal" min={0} placeholder="e.g. 10" useGrouping={false} inputClassName="w-full" />
          </div>
          <div className="p-field p-col-12 p-md-6">
            <label className="block mb-2">Carbohydrates (g/100g)</label>
            <InputNumber value={values.carbs_g} onValueChange={(e) => updateField("carbs_g", e.value)} mode="decimal" min={0} placeholder="e.g. 50" useGrouping={false} inputClassName="w-full" />
          </div>
          <div className="p-field p-col-12 p-md-6">
            <label className="block mb-2">Fibre (g/100g)</label>
            <InputNumber value={values.fiber_g} onValueChange={(e) => updateField("fiber_g", e.value)} mode="decimal" min={0} placeholder="e.g. 2" useGrouping={false} inputClassName="w-full" />
          </div>
          <div className="p-field p-col-12 p-md-6">
            <label className="block mb-2">Moisture (g/100g)</label>
            <InputNumber value={values.moisture_g} onValueChange={(e) => updateField("moisture_g", e.value)} mode="decimal" min={0} placeholder="e.g. 8" useGrouping={false} inputClassName="w-full" />
          </div>
          <div className="p-field p-col-12 p-md-6">
            <label className="block mb-2">Ash (g/100g)</label>
            <InputNumber value={values.ash_g} onValueChange={(e) => updateField("ash_g", e.value)} mode="decimal" min={0} placeholder="e.g. 1" useGrouping={false} inputClassName="w-full" />
          </div>
        </div>

        <div className="flex gap-2 mt-3">
          <Button label="Save" icon="pi pi-check" onClick={handleSave} />
          <Button label="Clear" icon="pi pi-trash" className="p-button-secondary" onClick={handleClear} type="button" />
        </div>
      </Card>

      <Card title="Current values">
        <ul className="m-0 pl-3">
          <li>Energy: {values.energy_kcal ?? "—"} kcal</li>
          <li>Protein: {values.protein_g ?? "—"} g</li>
          <li>Fat: {values.fat_g ?? "—"} g</li>
          <li>Carbohydrates: {values.carbs_g ?? "—"} g</li>
          <li>Fibre: {values.fiber_g ?? "—"} g</li>
          <li>Moisture: {values.moisture_g ?? "—"} g</li>
          <li>Ash: {values.ash_g ?? "—"} g</li>
        </ul>
      </Card>
    </div>
  );
};

export default NutritionalValuesForm;
