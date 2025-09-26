import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const client = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

const withAuth = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const submitRating = async (token, { speciesId, rating, comment }) => {
  const payload = { species_id: speciesId, rating, comment };
  const response = await client.post('/ratings', payload, {
    ...withAuth(token),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  });
  return response.data;
};


