import { NavLink, Link } from "react-router-dom";

export default function Navbar() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="material-symbols-outlined">menu</span>
          <strong>V RESTAURANT</strong>
        </Link>
        <nav className="nav-links">
          <NavLink to="/">Trang chủ</NavLink>
          <NavLink to="/menu">Thực đơn</NavLink>
          <NavLink to="/reservation">Đặt bàn</NavLink>
          <NavLink to="/about">Giới thiệu</NavLink>
          <NavLink to="/contact">Liên hệ</NavLink>
          <NavLink to="/chat">Chat</NavLink>
          <NavLink to="/account">Tài khoản</NavLink>
          <Link to="/reservation" className="nav-cta">Đặt ngay</Link>
        </nav>
      </header>

      <nav className="bottom-nav">
        <NavLink to="/">
          <span className="material-symbols-outlined">home</span>
          <small>Trang chủ</small>
        </NavLink>
        <NavLink to="/menu">
          <span className="material-symbols-outlined">restaurant_menu</span>
          <small>Thực đơn</small>
        </NavLink>
        <NavLink to="/reservation">
          <span className="material-symbols-outlined">calendar_month</span>
          <small>Đặt bàn</small>
        </NavLink>
        <NavLink to="/contact">
          <span className="material-symbols-outlined">call</span>
          <small>Liên hệ</small>
        </NavLink>
        <NavLink to="/chat">
          <span className="material-symbols-outlined">chat</span>
          <small>Chat</small>
        </NavLink>
        <NavLink to="/account">
          <span className="material-symbols-outlined">account_circle</span>
          <small>Tài khoản</small>
        </NavLink>
      </nav>
    </>
  );
}
