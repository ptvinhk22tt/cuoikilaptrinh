import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Menu from "./pages/Menu.jsx";
import MenuDetail from "./pages/MenuDetail.jsx";
import Reservation from "./pages/Reservation.jsx";
import Contact from "./pages/Contact.jsx";
import Chat from "./pages/Chat.jsx";
import Account from "./pages/Account.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/admin/Dashboard.jsx";
import ManageMenu from "./pages/admin/ManageMenu.jsx";
import ManageTables from "./pages/admin/ManageTables.jsx";
import ManageReservations from "./pages/admin/ManageReservations.jsx";
import ManageCustomers from "./pages/admin/ManageCustomers.jsx";
import AdminChat from "./pages/admin/AdminChat.jsx";

function RequireAdmin({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/menu/:id" element={<MenuDetail />} />
        <Route path="/reservation" element={<Reservation />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/account" element={<Account />} />
        <Route path="/login" element={<Navigate to="/admin/login" replace />} />
      </Route>

      <Route path="/admin/login" element={<Login />} />

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="menu" element={<ManageMenu />} />
        <Route path="tables" element={<ManageTables />} />
        <Route path="reservations" element={<ManageReservations />} />
        <Route path="customers" element={<ManageCustomers />} />
        <Route path="chat" element={<AdminChat />} />
      </Route>
    </Routes>
  );
}
