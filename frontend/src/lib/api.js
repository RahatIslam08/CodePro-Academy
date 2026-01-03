// src/lib/api.js
import axios from "axios";

// Get API URL from environment or use default
// Backend port defaults to 5000 (from env.example) or 8080 (from server.js)
const getApiUrl = () => {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  // Default to 5000 to match env.example, but can be overridden
  const backendPort = process.env.REACT_APP_BACKEND_PORT || "5000";
  return `http://localhost:${backendPort}/api`;
};

const api = axios.create({
  baseURL: getApiUrl(),
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message);
      return Promise.reject({
        ...error,
        message: 'Network error. Please check your connection and ensure the backend server is running.',
      });
    }
    return Promise.reject(error);
  }
);

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
