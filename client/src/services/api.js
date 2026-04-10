import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
});

// Attach JWT to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ───
export const register = (data) => API.post("/auth/register", data);
export const login = (data) => API.post("/auth/login", data);

// ─── Activities ───
export const fetchActivities = (params) => API.get("/activities", { params });
export const createActivity = (data) => API.post("/activities", data);
export const deleteActivity = (id) => API.delete(`/activities/${id}`);

// ─── Summaries ───
export const fetchSummary = () => API.get("/summary");
export const fetchWeeklySummary = () => API.get("/summary/weekly");
export const fetchCommunityAvg = () => API.get("/community-average");

// ─── Insights ───
export const fetchInsights = () => API.get("/insights");

export default API;