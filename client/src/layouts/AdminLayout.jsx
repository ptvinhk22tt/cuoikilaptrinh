import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

export default function AdminLayout() {
  const navigate = useNavigate();

  function logout() {
    authService.logout();
    navigate("/admin/login");
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-logo">V ADMIN</div>
        <nav>
          <NavLink to="/admin" end><span className="material-symbols-outlined">dashboard</span>Tổng quan</NavLink>
          <NavLink to="/admin/menu"><span className="material-symbols-outlined">edit_note</span>Quản lý món ăn</NavLink>
          <NavLink to="/admin/tables"><span className="material-symbols-outlined">table_restaurant</span>Quản lý bàn</NavLink>
          <NavLink to="/admin/reservations"><span className="material-symbols-outlined">book_online</span>Quản lý đặt bàn</NavLink>
          <NavLink to="/admin/customers"><span className="material-symbols-outlined">manage_accounts</span>Quản lý tài khoản</NavLink>
          <NavLink to="/admin/chat"><span className="material-symbols-outlined">forum</span>Chat khách hàng</NavLink>
        </nav>
        <div className="admin-user">
          <div>A</div>
          <p><strong>Quản trị viên</strong><span>Điều hành nhà hàng</span></p>
        </div>
        <button className="admin-logout" onClick={logout}>
          <span className="material-symbols-outlined">logout</span>Đăng xuất
        </button>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="eyebrow">V RESTAURANT</span>
            <h2>Bảng điều khiển quản trị</h2>
          </div>
          <button className="admin-top-action" onClick={() => navigate("/admin/customers")}>
            <span className="material-symbols-outlined">manage_accounts</span>Tài khoản khách hàng
          </button>
        </header>
        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
