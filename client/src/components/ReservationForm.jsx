import { useEffect, useState } from "react";
import { reservationService } from "../services/reservationService";
import { authService } from "../services/authService";

const initialForm = {
  customer_name: "",
  phone: "",
  email: "",
  reservation_date: "",
  reservation_time: "",
  number_of_guests: 2,
  note: ""
};

export default function ReservationForm({ compact = false }) {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const customerUser = authService.getCustomer();
    if (!customerUser) return;
    setForm((current) => ({
      ...current,
      customer_name: current.customer_name || customerUser.name || "",
      email: current.email || customerUser.email || ""
    }));
  }, []);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await reservationService.create(form);
      setMessage(response.data.message);
      setForm(initialForm);
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể gửi đặt bàn.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className={`form-panel ${compact ? "booking-grid" : ""}`} onSubmit={handleSubmit}>
      <label>
        Tên của bạn
        <input name="customer_name" placeholder="Nguyễn Văn A" value={form.customer_name} onChange={handleChange} required />
      </label>
      <label>
        Số điện thoại
        <input name="phone" placeholder="0900000000" value={form.phone} onChange={handleChange} required />
      </label>
      <label>
        Email
        <input type="email" name="email" placeholder="you@email.com" value={form.email} onChange={handleChange} required />
      </label>
      <label>
        Ngày đặt
        <input type="date" name="reservation_date" value={form.reservation_date} onChange={handleChange} required />
      </label>
      <label>
        Giờ đặt
        <input type="time" name="reservation_time" value={form.reservation_time} onChange={handleChange} required />
      </label>
      <label>
        Số lượng khách
        <input type="number" min="1" name="number_of_guests" value={form.number_of_guests} onChange={handleChange} required />
      </label>
      {!compact && (
        <label className="form-wide">
          Ghi chú
          <textarea name="note" rows="4" value={form.note} onChange={handleChange} />
        </label>
      )}
      {compact && (
        <input type="hidden" name="note" value={form.note} onChange={handleChange} />
      )}
      <div className="form-actions">
        <button className="btn primary" disabled={loading}>{loading ? "Đang gửi..." : "Gửi yêu cầu đặt bàn"}</button>
        {message && <p className="form-message">{message}</p>}
      </div>
    </form>
  );
}
