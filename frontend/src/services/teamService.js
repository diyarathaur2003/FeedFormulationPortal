// Base API path for team operations
const API_ORIGIN =
  import.meta?.env?.VITE_API_ORIGIN ||
  process.env.REACT_APP_API_ORIGIN ||
  "http://localhost:5000";
const API_BASE = `${API_ORIGIN}/api/team`;

// Handle backend response format
const normalize = (json) => (Array.isArray(json) ? json : json?.data ?? []);

// Get all teams
export const fetchAllTeams = async (token) => {
  const res = await fetch(`${API_BASE}/all`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await res.text());
  return normalize(await res.json());
};

// Create a team
export const createTeam = async (name, token) => {
  const res = await fetch(`${API_BASE}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error((await res.json())?.message || "Create failed");
  return await res.json();
};

// Delete a team
export const deleteTeam = async (teamId, token) => {
  const res = await fetch(`${API_BASE}/${teamId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error((await res.json())?.message || "Delete failed");
  return await res.json();
};
