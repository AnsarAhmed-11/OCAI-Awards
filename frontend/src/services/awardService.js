import api from "./api.js";

export const listAwards = async (params = {}) => (await api.get("/awards", { params })).data;
export const getAward = async (id) => (await api.get(`/awards/${id}`)).data.award;
export const createAward = async (payload) => (await api.post("/awards", payload)).data.award;
export const updateAward = async (id, payload) => (await api.patch(`/awards/${id}`, payload)).data.award;
export const deleteAward = async (id) => api.delete(`/awards/${id}`);
