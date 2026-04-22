import api from "./api";

export const sendEmail = (data) => api.post("/email/send", data);

export const scheduleEmail = (data, time) =>
  api.post(`/email/schedule?time=${time}`, data);

export const sendBulkEmail = (data) => api.post("/email/bulk-send", data);

export const getLogs = () => api.get("/email/logs");

export const getStats = () => api.get("/email/stats");