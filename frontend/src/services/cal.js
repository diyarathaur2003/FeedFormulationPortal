import axios from 'axios';

export const solveFeed = async (token, data) => {
  console.log('Sending solveFeed request:', data); // Debug
  const response = await axios.post('http://localhost:5000/api/cal/solve', data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};