// src/services/speciesService.js
import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// Axios instance
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: { "Content-Type": "multipart/form-data" },
});

// Auth header helper
const withAuth = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const getAllSpecies = async (token, params = {}) => {
  const response = await apiClient.get("/species", {
    ...withAuth(token),
    params,
  });
  return response.data;
};

export const getSpeciesById = async (token, id) => {
  const response = await apiClient.get(`/species/${id}`, withAuth(token));
  return response.data;
};

export const createSpecies = async (token, speciesData) => {
  const isFormData =
    typeof FormData !== "undefined" && speciesData instanceof FormData;

  const headers = isFormData
    ? { ...withAuth(token).headers, "Content-Type": "multipart/form-data" }
    : { ...withAuth(token).headers, "Content-Type": "application/json" };

  const response = await apiClient.post("/species", speciesData, { headers });
  return response.data;
};

export const updateSpecies = async (token, id, speciesData) => {
  const response = await apiClient.put(
    `/species/${id}`,
    speciesData,
    withAuth(token)
  );
  return response.data;
};

export const deleteSpecies = async (token, id) => {
  const response = await apiClient.delete(`/species/${id}`, withAuth(token));
  return response.data;
};

export const searchSpecies = async (token, searchTerm) => {
  const response = await apiClient.get("/species", {
    ...withAuth(token),
    params: { search: searchTerm },
  });
  return response.data;
};

/**
 * IMPORTANT: Normalize so callers can safely do:
 *   const resp = await getSpeciesWithDietSpecs(...);
 *   setSpecies(resp.data);           // resp.data is ALWAYS an array
 */
export const getSpeciesWithDietSpecs = async (token, search = "") => {
  const resp = await apiClient.get("/species/with-diet-specs", {
    ...withAuth(token),
    params: search ? { search } : {},
  });

  // Backend may return either an array or { data: [...] }
  const normalized = Array.isArray(resp.data)
    ? resp.data
    : Array.isArray(resp.data?.data)
    ? resp.data.data
    : [];

  // Return axios-like object but force data to be an array
  return { ...resp, data: normalized };
};

export const createSpeciesWithSpecs = async (token, payload) => {
  const headers = {
    ...withAuth(token).headers,
    "Content-Type": "application/json",
  };

  try {
    const res = await apiClient.post("/species/with-specs", payload, { headers });
    return res.data;
  } catch (err) {
    // If the backend doesn't have /species/with-specs, fall back to basic create
    if (err?.response?.status === 404) {
      const speciesOnly = payload?.species ?? payload;
      return await createSpecies(token, speciesOnly);
    }
    throw err;
  }
};
