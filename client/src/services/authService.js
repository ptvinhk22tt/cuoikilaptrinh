import api from "./api";

export const authService = {
  login: (data) => api.post("/auth/login", data),
  getCustomers: () => api.get("/auth/customers"),
  deleteCustomer: (id) => api.delete(`/auth/customers/${id}`),
  customerLogin: (data) => api.post("/auth/customer/login", data),
  customerRegister: (data) => api.post("/auth/customer/register", data),
  getCustomer: () => {
    const rawUser = localStorage.getItem("customerUser");
    if (!rawUser) return null;

    try {
      return JSON.parse(rawUser);
    } catch {
      localStorage.removeItem("customerToken");
      localStorage.removeItem("customerUser");
      return null;
    }
  },
  saveCustomerSession: ({ token, user }) => {
    localStorage.setItem("customerToken", token);
    localStorage.setItem("customerUser", JSON.stringify(user));
  },
  customerLogout: () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerUser");
    localStorage.removeItem("chatRoomId");
  },
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
  }
};
