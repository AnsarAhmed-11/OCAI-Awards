import api from "./api.js";

export const getMe = async () => (await api.get("/auth/me")).data.user;
export const login = async (payload) => (await api.post("/auth/login", payload)).data.user;
export const register = async (payload) => (await api.post("/auth/register", payload)).data.user;
export const logout = async () => api.post("/auth/logout");
