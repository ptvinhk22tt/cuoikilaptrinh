import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";

const blank = { table_name: "", capacity: 2, status: "available" };
const statusNames = {
  available: "Chưa đặt",
  reserved: "Đã đặt",
  serving: "Đang phục vụ"
};

function formatReservationTime(reservation) {
  if (!reservation) return "";
  return `${new Date(reservation.reservation_date).toLocaleDateString("vi-VN")} lúc ${String(reservation.reservation_time).slice(0, 5)}`;
}

export default function ManageTables() {
  const [tables, setTables] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");

  function loadData() {
    api
      .get("/tables")
      .then((res) => {
        setTables(res.data);
        setMessage("");
      })
      .catch((error) => {
        setMessage(error.response?.data?.message || "Không thể tải danh sách bàn.");
      });
  }

  useEffect(loadData, []);

  const filteredTables = useMemo(() => {
    return filter === "all" ? tables : tables.filter((table) => table.actual_status === filter);
  }, [tables, filter]);

  const availableCount = tables.filter((table) => table.actual_status === "available").length;
  const reservedCount = tables.filter((table) => table.actual_status === "reserved").length;
  const servingCount = tables.filter((table) => table.actual_status === "serving").length;

  async function submit(event) {
    event.preventDefault();
    if (editingId) await api.put(`/tables/${editingId}`, form);
    else await api.post("/tables", form);
    setForm(blank);
    setEditingId(null);
    loadData();
  }

  async function remove(id) {
    if (window.confirm("Xóa bàn này?")) {
      await api.delete(`/tables/${id}`);
      loadData();
    }
  }

  function edit(table) {
    setEditingId(table.id);
    setForm({
      table_name: table.table_name,
      capacity: table.capacity,
      status: table.status
    });
  }

  return (
    <div className="admin-table-page">
      <section className="admin-page-head">
        <div>
          <h1>Quản lý bàn</h1>
          <p>Hiển thị 30 bàn và trạng thái thực tế dựa trên các đơn đặt bàn đang chờ hoặc đã xác nhận.</p>
        </div>
        <div className="admin-mini-stats glass-card">
          <div><strong>{tables.length}</strong><span>Tổng bàn</span></div>
          <div><strong>{availableCount}</strong><span>Chưa đặt</span></div>
          <div><strong>{reservedCount}</strong><span>Đã đặt</span></div>
          <div><strong>{servingCount}</strong><span>Đang phục vụ</span></div>
        </div>
      </section>

      <form className="admin-dish-form glass-card" onSubmit={submit}>
        <h2>{editingId ? "Sửa bàn" : "Thêm bàn mới"}</h2>
        <input placeholder="Tên bàn" value={form.table_name} onChange={(e) => setForm({ ...form, table_name: e.target.value })} required />
        <input type="number" min="1" placeholder="Sức chứa" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option value="available">Chưa đặt</option>
          <option value="reserved">Đã đặt thủ công</option>
          <option value="serving">Đang phục vụ</option>
        </select>
        <div className="admin-form-actions">
          <button className="admin-primary">{editingId ? "Cập nhật bàn" : "Thêm bàn"}</button>
          {editingId && <button type="button" className="admin-secondary" onClick={() => { setEditingId(null); setForm(blank); }}>Hủy sửa</button>}
        </div>
      </form>

      <section className="admin-filter-panel glass-card table-filter-panel">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Tất cả trạng thái</option>
          <option value="available">Chưa đặt</option>
          <option value="reserved">Đã đặt</option>
          <option value="serving">Đang phục vụ</option>
        </select>
        <button className="icon-button" type="button" onClick={() => setFilter("all")}>
          <span className="material-symbols-outlined">filter_alt_off</span>
        </button>
      </section>

      {message && <p className="form-message admin-message">{message}</p>}

      <section className="admin-table-cards">
        {filteredTables.map((table) => (
          <article className={`admin-table-card glass-card table-${table.actual_status}`} key={table.id}>
            <div className="table-icon"><span className="material-symbols-outlined">table_restaurant</span></div>
            <div>
              <h3>{table.table_name}</h3>
              <p>{table.capacity} khách</p>
            </div>
            <span className={`reservation-status ${table.actual_status === "available" ? "confirmed" : table.actual_status === "reserved" ? "pending" : "cancelled"}`}>
              {statusNames[table.actual_status]}
            </span>
            {table.active_reservation && (
              <div className="table-reservation-info">
                <strong>{table.active_reservation.customer_name}</strong>
                <span>{formatReservationTime(table.active_reservation)}</span>
                <span>{table.active_reservation.number_of_guests} khách - {table.active_reservation.phone}</span>
              </div>
            )}
            {!table.active_reservation && (
              <div className="table-reservation-info muted">
                <strong>{table.actual_status === "available" ? "Sẵn sàng nhận khách" : statusNames[table.actual_status]}</strong>
                <span>{table.actual_status === "available" ? "Chưa có đơn đặt bàn đang giữ chỗ." : "Trạng thái đang được đặt thủ công trong hệ thống."}</span>
              </div>
            )}
            <div className="admin-row-actions">
              <button onClick={() => edit(table)} title="Sửa bàn"><span className="material-symbols-outlined">edit</span></button>
              <button onClick={() => remove(table.id)} title="Xóa bàn"><span className="material-symbols-outlined">delete</span></button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
