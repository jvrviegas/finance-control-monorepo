import axios from "axios";
import { supabase } from "../../lib/supabase";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

const api = axios.create({
  baseURL: API_URL,
  timeout: parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || "30000", 10),
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token from Supabase session
api.interceptors.request.use(
  async (config) => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.access_token) {
        config.headers.Authorization = `Bearer ${session.access_token}`;
      }
    } catch (error) {
      console.error("Error getting auth token:", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      const message = error.response.data?.message || error.response.statusText;
      console.error("API Error:", message);
      throw new Error(message);
    } else if (error.request) {
      // Request made but no response
      console.error("Network Error:", error.message);
      throw new Error("Network error. Please check your connection.");
    } else {
      // Something else happened
      console.error("Error:", error.message);
      throw new Error(error.message);
    }
  },
);

export default api;
