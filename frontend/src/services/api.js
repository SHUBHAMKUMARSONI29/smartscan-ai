
import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://smartscan-ai-backend-rpst.onrender.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
});

export default api;
