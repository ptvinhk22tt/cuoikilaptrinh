import { useEffect, useMemo, useState } from "react";
import { reservationService } from "../../services/reservationService";

const statusNames = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy"
};

export default function ManageReservations() {
  const [reservations, setReservations] = useState([]);
  const [lastUpdated, setLastUpdated] = useState("");

  function sortReservations(data) {
    return [...data].sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (a.status !== "pending" && b.status === "pending") return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime() || b.id - a.id;
    });
  }

  function loadData() {
    reservationService.getAll().then((res) => {
      setReservations(sortReservations(res.data));
      setLastUpdated(new Date().toLocaleTimeString("vi-VN"));
    });
  }

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
  }, []);

  const pendingCount = useMemo(() => reservations.filter((item) => item.status === "pending").length, [reservations]);

  async function changeStatus(id, status) {
    await reservationService.updateStatus(id, status);
    loadData();
  }

  async function remove(id) {
    if (window.confirm("Xóa đơn đặt bàn này?")) {
      await reservationService.remove(id);
      loadData();
    }
  }

  return (
    <div className="admin-reservation-page">
      <section className="admin-page-head">
        <div>
          <h1>Quản lý đặt bàn</h1>
          <p>Đơn mới tự cập nhật mỗi 5 giây, ưu tiên trạng thái chờ xác nhận lên đầu.</p>
        </div>
        <div className="admin-mini-stats glass-card">
          <div><strong>{reservations.length}</strong><span>Tổng đơn</span></div>
          <div><strong>{pendingCount}</strong><span>Đang chờ</span></div>
        </div>
      </section>

      <div className="live-strip glass-card">
        <span className="live-dot" />
        <strong>Đặt bàn trực tiếp</strong>
        <p>Cập nhật lần cuối: {lastUpdated || "Đang tải..."}</p>
        <button className="admin-secondary" onClick={loadData}>Làm mới ngay</button>
      </div>

      <section className="admin-table-panel glass-card">
        <table className="admin-food-table admin-reservation-table">
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>Liên hệ</th>
              <th>Ngày giờ</th>
              <th>Số khách</th>
              <th>Ghi chú</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((item) => (
              <tr key={item.id} className={item.status === "pending" ? "priority-row" : ""}>
                <td>
                  <strong className="admin-dish-name">{item.customer_name}</strong>
                  <span className="admin-dish-desc">Tạo lúc {new Date(item.created_at).toLocaleString("vi-VN")}</span>
                </td>
                <td>{item.phone}<br />{item.email}</td>
                <td>{String(item.reservation_date).slice(0, 10)} {item.reservation_time}</td>
                <td>{item.number_of_guests}</td>
                <td>{item.note || "Không có ghi chú"}</td>
                <td><span className={`reservation-status ${item.status}`}>{statusNames[item.status]}</span></td>
                <td>
                  <div className="admin-row-actions">
                    <button onClick={() => changeStatus(item.id, "confirmed")} title="Xác nhận">
                      <span className="material-symbols-outlined">check_circle</span>
                    </button>
                    <button onClick={() => changeStatus(item.id, "cancelled")} title="Hủy">
                      <span className="material-symbols-outlined">cancel</span>
                    </button>
                    <button onClick={() => remove(item.id)} title="Xóa">
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
