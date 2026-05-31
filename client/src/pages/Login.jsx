import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

export default function Login() {
  const [form, setForm] = useState({ email: "admin@restaurantv.com", password: "password" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const response = await authService.login(form);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("admin", JSON.stringify(response.data.user));
      navigate("/admin");
    } catch (error) {
      setMessage(error.response?.data?.message || "Đăng nhập thất bại.");
    }
  }

  return (
    <section className="admin-login-page">
      <div className="admin-login-card">
        <Link to="/" className="brand dark-brand">
          <span>RESTAURANT V</span>
          <small>Trang khách hàng</small>
        </Link>
        <div className="section-heading">
          <span className="eyebrow">Khu quản trị</span>
          <h1>Đăng nhập quản trị</h1>
          <p>Khu vực quản lý món ăn, bàn ăn và đơn đặt bàn.</p>
        </div>
        <form className="form-panel flat" onSubmit={handleSubmit}>
          <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={handleChange} required /></label>
          <button className="btn primary">Đăng nhập</button>
          {message && <p className="form-message">{message}</p>}
        </form>
      </div>
    </section>
  );
}
