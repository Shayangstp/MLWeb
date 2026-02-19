import axios from "axios";
import { getAuthToken } from "./cookies";

/**
 * Shared API client:
 * - defaults to nginx reverse proxy path in containerized production
 * - can be overridden at build time via VITE_API_URL
 */
const apiBaseUrl = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({
  baseURL: apiBaseUrl,
  // baseURL: "http://localhost:3000/api"
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
