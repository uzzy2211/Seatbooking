import axios from 'axios';

// All API requests go through the Vite dev‑server proxy at the `/api` prefix.
// In production the frontend will be served from the same origin, so the base
// URL can be left empty (relative) or point to the actual backend.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
});

export default api;
