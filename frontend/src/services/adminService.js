import api from "./api.js";

export const dashboardData = async () =>
  (await api.get("/admin/dashboard")).data.dashboard;
export const listNominations = async (params = {}) =>
  (await api.get("/admin/nominations", { params })).data;
export const nominationDetail = async (id) =>
  (await api.get(`/admin/nominations/${id}`)).data.nomination;
export const setNominationStatus = async (id, status, adminRemarks) => {
  const remarks = adminRemarks ?? window.prompt("Required decision remarks:", "");
  if ((status === "approved" || status === "accepted" || status === "rejected") && !remarks?.trim()) throw new Error("Decision remarks are required");
  return (await api.patch(`/admin/nominations/${id}/status`, { status: status === "approved" ? "accepted" : status, adminRemarks: remarks })).data.nomination;
};
export const listUsers = async (params = {}) => (await api.get("/admin/users", { params })).data;
export const userDetail = async (id) => (await api.get(`/admin/users/${id}`)).data;
export const listAdminAwards = async (params = {}) => (await api.get("/admin/awards", { params })).data;
export const adminAwardDetail = async (id) => (await api.get(`/admin/awards/${id}`)).data.award;
