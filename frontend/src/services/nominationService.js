import api from "./api.js";

export const submitNomination = async (payload) => (await api.post("/nominations", payload)).data.nomination;
export const myNominations = async () => (await api.get("/nominations/me")).data.nominations;
export const getNomination = async (id) => (await api.get(`/nominations/${id}`)).data.nomination;
