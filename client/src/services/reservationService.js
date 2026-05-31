import api from "./api";

export const reservationService = {
  getAll: () => api.get("/reservations"),
  getMine: () =>
    api.get("/reservations/my", {
      headers: { Authorization: `Bearer ${localStorage.getItem("customerToken") || ""}` }
    }),
  create: (data) => api.post("/reservations", data),
  updateStatus: (id, status) => api.put(`/reservations/${id}/status`, { status }),
  remove: (id) => api.delete(`/reservations/${id}`)
};
