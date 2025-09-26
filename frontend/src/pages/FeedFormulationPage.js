import React, { useEffect, useRef, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Toast } from "primereact/toast";
import { Chart } from "primereact/chart";
import { useAuth } from "@clerk/clerk-react";
import { getAllSpecies } from "../services/speciesService";
import { fetchAllIngredients } from "../services/ingredientService";
import { solveFeed } from "../services/cal";
import '../styles/style.css';

const FeedFormulationPage = () => {
  const { getToken } = useAuth();
  const toast = useRef(null);

  const [speciesList, setSpeciesList] = useState([]);
  const [selectedSpecies, setSelectedSpecies] = useState(null);

  const [weightCategories] = useState([
    { id: 1, category_name: "Nursery (<350 g)" },
    { id: 2, category_name: "Grower (350-1000 g)" },
    { id: 3, category_name: "Large (1000+ g)" },
  ]);
  const [selectedWeightCat, setSelectedWeightCat] = useState(null);

  const [ingredients, setIngredients] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSpecies();
    loadIngredients();
  }, []);

  const loadSpecies = async () => {
    try {
      const token = await getToken();
      const res = await getAllSpecies(token);
      setSpeciesList(res.data);
    } catch (err) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Failed to load species",
      });
    }
  };

  const loadIngredients = async () => {
    try {
      const token = await getToken();
      const res = await fetchAllIngredients(token, 1, 100);
      setIngredients(res.data);
    } catch (err) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Failed to load ingredients",
      });
    }
  };

  const handleSolve = async () => {
    if (!selectedSpecies || !selectedWeightCat || !selectedIngredients.length) {
      toast.current.show({
        severity: "warn",
        summary: "Missing Data",
        detail: "Please select species, weight category, and at least one ingredient",
      });
      return;
    }

    const payload = {
      speciesId: selectedSpecies.id,
      weightCatId: selectedWeightCat.id,
      ingredientIds: selectedIngredients.map((i) => Number(i.id)),
    };
    console.log('Sending payload:', payload); // Debug

    try {
      setLoading(true);
      const token = await getToken();
      const res = await solveFeed(token, payload);
      setResults(res);
      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: "Optimal feed calculated",
      });
    } catch (err) {
      console.error("Feed calculation error:", err.response?.data || err.message);
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Feed calculation failed",
      });
    } finally {
      setLoading(false);
    }
  };

  const nutrientChart = results
    ? {
        labels: Object.keys(results.nutrients),
        datasets: [
          {
            label: "Required Min",
            backgroundColor: "#4CAF50",
            data: Object.values(results.nutrients).map((n) => n.min || 0),
          },
          {
            label: "Achieved",
            backgroundColor: "#FF5722",
            data: Object.values(results.nutrients).map((n) => n.achieved || 0),
          },
        ],
      }
    : null;

  return (
    <div className="p-8 bg-gradient-to-br from-green-100 to-blue-100 min-h-screen">
      <Toast ref={toast} />
      <div className="max-w-xl mx-auto">
        <div className="bg-white shadow-2xl rounded-2xl p-8 mb-8 transform hover:scale-105 transition duration-300">
          <h1 className="text-3xl font-extrabold mb-6 text-center text-green-700">Advanced Feed Calculator</h1>
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-semibold text-gray-800">Species</label>
              <Dropdown
                value={selectedSpecies}
                options={speciesList}
                onChange={(e) => setSelectedSpecies(e.value)}
                optionLabel="common_name"
                placeholder="Select Species"
                className="w-full p-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-gray-800">Weight Category</label>
              <Dropdown
                value={selectedWeightCat}
                options={weightCategories}
                onChange={(e) => setSelectedWeightCat(e.value)}
                optionLabel="category_name"
                placeholder="Select Weight Category"
                className="w-full p-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-gray-800">Ingredients</label>
              <MultiSelect
                value={selectedIngredients}
                options={ingredients}
                onChange={(e) => setSelectedIngredients(e.value)}
                optionLabel="Name"
                placeholder="Select Ingredients"
                display="chip"
                className="w-full p-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
           <Button
  label="Calculate"
  icon="pi pi-check"
  onClick={handleSolve}
  loading={loading}
  disabled={!selectedSpecies || !selectedWeightCat || !selectedIngredients.length}
  severity="success"
  className="w-full !bg-green-600 !text-white p-4 rounded-lg hover:!bg-green-700 transition duration-300 text-xl font-bold mt-4"
/>

          </div>
        </div>
        {results && (
          <div className="bg-white shadow-2xl rounded-2xl p-8 transform hover:scale-105 transition duration-300">
            <h3 className="text-2xl font-bold mb-6 text-center text-blue-700">Nutrient Achievement</h3>
            <Chart type="bar" data={nutrientChart} className="w-full h-96" />
            <div className="mt-6 text-2xl font-bold text-center text-green-700">
              Total Cost: ${results.total_batch_cost.toFixed(2)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default FeedFormulationPage;