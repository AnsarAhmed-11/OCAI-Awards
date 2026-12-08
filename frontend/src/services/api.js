import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const messageFromError = (error, fallback = "Something went wrong. Please try again.") =>
  error?.response?.data?.message || fallback;

export default api;
