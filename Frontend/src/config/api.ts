import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const API_DOCS_URL = import.meta.env.VITE_API_DOCS_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export default api;
