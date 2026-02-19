import axios from 'axios';
import { getAuthToken } from './cookies';

/**
 * Shared API client:
 * - calls backend directly via Vite env base URL
 * - injects bearer token from cookie when present
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
