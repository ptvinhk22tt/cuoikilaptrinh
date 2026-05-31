import { useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { reservationService } from "../services/reservationService";
import socket from "../services/socket";

const statusNames = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy"
};

function getStoredCustomer() {
  try {
    return authService.getCustomer();
  } catch {
    return null;
  }
}

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("vi-VN");
}

function formatDateTime(item) {
  return `${formatDate(item.reservation_date)} lúc ${String(item.reservation_time || "").slice(0, 5)}`;
}

function invoiceCode(id) {
  return `RV-${String(id).padStart(5, "0")}`;
}

export default function Account() {
  const [customerUser, setCustomerUser] = useState(getStoredCustomer);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [authMessage, setAuthMessage] = useState("");
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [socketReady, setSocketReady] = useState(false);

  const confirmedCount = useMemo(
    () => reservations.filter((item) => item.status === "confirmed").length,
    [reservations]
  );

  async function loadReservations() {
    if (!authService.getCustomer()) return;
    setLoading(true);
    try {
      const response = await reservationService.getMine();
      setReservations(response.data);
    } catch (error) {
      setAuthMessage(error.response?.data?.message || "Không thể tải thông tin đặt bàn.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (customerUser) loadReservations();
  }, [customerUser]);

  useEffect(() => {
    if (!customerUser?.email) return undefined;
    if (!socket.connected) socket.connect();

    function joinReservationRoom() {
      setSocketReady(true);
      socket.emit("customer:joinReservations", { email: customerUser.email });
    }

    function handleStatusUpdate(payload) {
      const updated = payload.reservation;
      if (!updated) return;

      setReservations((current) => {
        const exists = current.some((item) => item.id === updated.id);
        const next = exists
          ? current.map((item) => (item.id === updated.id ? updated : item))
          : [updated, ...current];
        return next.sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id);
      });

      if (updated.status === "confirmed") {
        setNotice(payload.invoice || updated);
      }
    }

    socket.on("connect", joinReservationRoom);
    socket.on("reservation:status", handleStatusUpdate);
    joinReservationRoom();

    return () => {
      socket.off("connect", joinReservationRoom);
      socket.off("reservation:status", handleStatusUpdate);
    };
  }, [customerUser]);

  function handleAuthChange(event) {
    setAuthForm({ ...authForm, [event.target.name]: event.target.value });
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthMessage("");

    try {
      const response =
        authMode === "login"
          ? await authService.customerLogin({ email: authForm.email, password: authForm.password })
          : await authService.customerRegister(authForm);

      authService.saveCustomerSession(response.data);
      setCustomerUser(response.data.user);
      setAuthForm({ name: "", email: "", password: "", phone: "" });
    } catch (error) {
      setAuthMessage(error.response?.data?.message || "Không thể xác thực tài khoản.");
    }
  }

  function logoutCustomer() {
    authService.customerLogout();
    setCustomerUser(null);
    setReservations([]);
    setNotice(null);
  }

  if (!customerUser) {
    return (
      <section className="account-page account-auth-page">
        <form className="form-panel account-auth-card" onSubmit={handleAuthSubmit}>
          <span className="eyebrow">Tài khoản khách hàng</span>
          <h1>{authMode === "login" ? "Đăng nhập để xem đặt bàn" : "Tạo tài khoản khách hàng"}</h1>
          <p>Xem trạng thái xác nhận đặt bàn và nhận thông báo hóa đơn ngay khi admin duyệt.</p>
          {authMode === "register" && (
            <>
              <label>
                Họ tên
                <input name="name" value={authForm.name} onChange={handleAuthChange} placeholder="Nguyen Van A" required />
              </label>
              <label>
                Số điện thoại
                <input name="phone" value={authForm.phone} onChange={handleAuthChange} placeholder="0909123456" />
              </label>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" value={authForm.email} onChange={handleAuthChange} placeholder="you@email.com" required />
          </label>
          <label>
            Mật khẩu
            <input name="password" type="password" value={authForm.password} onChange={handleAuthChange} placeholder="Tối thiểu 6 ký tự" required />
          </label>
          <button className="btn primary">{authMode === "login" ? "Đăng nhập" : "Đăng ký"}</button>
          {authMessage && <p className="form-message">{authMessage}</p>}
          <button
            className="account-auth-switch"
            type="button"
            onClick={() => {
              setAuthMode(authMode === "login" ? "register" : "login");
              setAuthMessage("");
            }}
          >
            {authMode === "login" ? "Chưa có tài khoản? Đăng ký" : "Đã có tài khoản? Đăng nhập"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="account-page">
      {notice && (
        <div className="account-confirmation-toast">
          <button type="button" onClick={() => setNotice(null)} aria-label="Đóng thông báo">
            <span className="material-symbols-outlined">close</span>
          </button>
          <span className="eyebrow">Đã xác nhận đặt bàn</span>
          <h2>Hóa đơn {notice.code || invoiceCode(notice.id)}</h2>
          <dl>
            <div><dt>Khách hàng</dt><dd>{notice.customerName || notice.customer_name}</dd></div>
            <div><dt>Thời gian</dt><dd>{notice.date ? `${formatDate(notice.date)} lúc ${String(notice.time).slice(0, 5)}` : formatDateTime(notice)}</dd></div>
            <div><dt>Số khách</dt><dd>{notice.guests || notice.number_of_guests}</dd></div>
            <div><dt>Địa điểm</dt><dd>{notice.location || "V Restaurant, 123 Lê Lợi, Quận 1, TP. Hồ Chí Minh"}</dd></div>
          </dl>
        </div>
      )}

      <div className="account-header">
        <div>
          <span className="eyebrow">Tài khoản của bạn</span>
          <h1>Xin chào, {customerUser.name}</h1>
          <p>Theo dõi đơn đặt bàn theo email {customerUser.email}. Trang này sẽ tự cập nhật khi admin xác nhận.</p>
        </div>
        <button className="btn ghost" type="button" onClick={logoutCustomer}>Đăng xuất</button>
      </div>

      <div className="account-summary">
        <div className="glass-card"><strong>{reservations.length}</strong><span>Tổng đặt bàn</span></div>
        <div className="glass-card"><strong>{confirmedCount}</strong><span>Đã xác nhận</span></div>
        <div className="glass-card"><strong>{socketReady ? "Live" : "..."}</strong><span>Thông báo</span></div>
      </div>

      <div className="live-strip glass-card">
        <span className="live-dot" />
        <strong>Trạng thái đặt bàn</strong>
        <p>{loading ? "Đang tải..." : "Dữ liệu được đồng bộ với admin theo thời gian thực."}</p>
        <button className="admin-secondary" onClick={loadReservations}>Làm mới</button>
      </div>

      <div className="account-reservation-list">
        {reservations.length === 0 && (
          <div className="glass-card account-empty">
            <span className="material-symbols-outlined">event_busy</span>
            <h2>Chưa có đặt bàn</h2>
            <p>Hãy đặt bàn bằng đúng email tài khoản này để theo dõi trạng thái xác nhận tại đây.</p>
          </div>
        )}

        {reservations.map((item) => (
          <article className="glass-card account-reservation-card" key={item.id}>
            <div>
              <span className={`reservation-status ${item.status}`}>{statusNames[item.status]}</span>
              <h2>Hóa đơn {invoiceCode(item.id)}</h2>
              <p>{formatDateTime(item)} tại V Restaurant, 123 Lê Lợi, Quận 1, TP. Hồ Chí Minh</p>
            </div>
            <dl>
              <div><dt>Khách hàng</dt><dd>{item.customer_name}</dd></div>
              <div><dt>Liên hệ</dt><dd>{item.phone}</dd></div>
              <div><dt>Số khách</dt><dd>{item.number_of_guests}</dd></div>
              <div><dt>Ghi chú</dt><dd>{item.note || "Không có ghi chú"}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
