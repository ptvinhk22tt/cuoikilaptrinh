import { useEffect, useState } from "react";
import api from "../../services/api";

const cards = [
  { key: "totalMenu", label: "Tổng món ăn", icon: "restaurant_menu" },
  { key: "totalTables", label: "Tổng bàn", icon: "table_restaurant" },
  { key: "totalReservations", label: "Tổng đơn đặt bàn", icon: "book_online" },
  { key: "pendingReservations", label: "Đơn chờ xác nhận", icon: "pending_actions" }
];

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalMenu: 0,
    totalTables: 0,
    totalReservations: 0,
    pendingReservations: 0
  });

  useEffect(() => {
    api.get("/dashboard/stats").then((res) => setStats(res.data)).catch(() => {});
  }, []);

  return (
    <div className="admin-dashboard-page">
      <section className="admin-page-head">
        <div>
          <h1>Dashboard tổng quan</h1>
          <p>Theo dõi nhanh thực đơn, bàn ăn và các đơn đặt bàn mới nhất của V Restaurant.</p>
        </div>
      </section>

      <div className="admin-stat-grid">
        {cards.map((card) => (
          <article className="admin-stat-card" key={card.key}>
            <span className="material-symbols-outlined">{card.icon}</span>
            <p>{card.label}</p>
            <strong>{stats[card.key]}</strong>
          </article>
        ))}
      </div>

      <section className="admin-dashboard-note glass-card">
        <div>
          <span className="eyebrow">Vận hành</span>
          <h2>Ưu tiên xử lý đơn chờ xác nhận</h2>
          <p>Truy cập Quản lý đặt bàn để xác nhận hoặc hủy đơn đặt bàn mới trong thời gian sớm nhất.</p>
        </div>
        <span className="material-symbols-outlined">room_service</span>
      </section>
    </div>
  );
}
