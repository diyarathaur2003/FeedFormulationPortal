import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const client = axios.create({ baseURL: `${API_BASE_URL}/api` });

const withAuth = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export const listTags = async (token) => {
  const resp = await client.get('/tags', withAuth(token));
  return resp.data;
};

export const createTag = async (token, name) => {
  const resp = await client.post('/tags', { name }, withAuth(token));
  return resp.data;
};


