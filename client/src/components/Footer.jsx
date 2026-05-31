import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">V RESTAURANT</div>
      <div className="footer-copy">© 2026 V RESTAURANT. ĐÃ ĐĂNG KÝ BẢN QUYỀN.</div>
      <div className="footer-links">
        <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
        <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
        <Link to="/contact">Liên hệ</Link>
        <Link to="/chat">Chat với admin</Link>
        <Link to="/admin/login">Quản trị</Link>
      </div>
    </footer>
  );
}
