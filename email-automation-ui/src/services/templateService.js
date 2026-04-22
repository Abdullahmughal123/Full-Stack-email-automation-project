import api from "./api";

export const getTemplates = () => api.get("/template");

export const addTemplate = (data) => api.post("/template", data);