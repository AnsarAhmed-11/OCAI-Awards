import api from "./api.js";

export const dashboardData = async () =>
  (await api.get("/admin/dashboard")).data.dashboard;
export const listNominations = async (params = {}) =>
  (await api.get("/admin/nominations", { params })).data;
export const nominationDetail = async (id) =>
  (await api.get(`/admin/nominations/${id}`)).data.nomination;
export const setNominationStatus = async (id, status) =>
  (await api.patch(`/admin/nominations/${id}/status`, { status })).data
    .nomination;
