import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { menuService } from "../services/menuService";

const categories = [
  { value: "all", label: "Tất cả" },
  { value: "appetizer", label: "Khai vị" },
  { value: "main", label: "Món chính" },
  { value: "drink", label: "Đồ uống" },
  { value: "dessert", label: "Tráng miệng" }
];

const categoryNames = {
  appetizer: "Khai vị",
  main: "Món chính",
  drink: "Đồ uống",
  dessert: "Tráng miệng"
};

export default function Menu() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    menuService.getAll({ search, category }).then((res) => setItems(res.data)).catch(() => setItems([]));
  }, [search, category]);

  const availableCount = useMemo(() => items.filter((item) => item.status === "available").length, [items]);

  return (
    <section className="section page-section menu-page">
      <div className="menu-page-head">
        <div>
          <span className="eyebrow">Bộ sưu tập món ăn</span>
          <h1>Thực đơn V Restaurant</h1>
          <p>Khám phá danh sách món ăn được tuyển chọn theo phong cách fine dining hiện đại.</p>
        </div>
        <div className="menu-count glass-card">
          <strong>{items.length}</strong>
          <span>Món đang hiển thị</span>
          <small>{availableCount} món còn phục vụ</small>
        </div>
      </div>

      <div className="toolbar menu-toolbar glass-card">
        <input placeholder="Tìm theo tên món hoặc mô tả..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </div>

      <div className="menu-detail-grid">
        {items.map((item) => (
          <article className="menu-detail-card glass-card" key={item.id}>
            <Link to={`/menu/${item.id}`} className="menu-detail-image">
              <img src={item.image} alt={item.name} />
              <span>{categoryNames[item.category] || item.category}</span>
            </Link>
            <div className="menu-detail-body">
              <div className="dish-line">
                <h3>{item.name}</h3>
                <strong>{Number(item.price).toLocaleString("vi-VN")}đ</strong>
              </div>
              <p>{item.description}</p>
              <ul>
                <li>Thành phần chính: nguyên liệu tươi theo mùa, sốt đặc trưng của bếp.</li>
                <li>Gợi ý dùng kèm: salad nhẹ, vang trắng hoặc trà trái cây tùy nhóm món.</li>
                <li>Trạng thái: {item.status === "available" ? "Còn món" : "Tạm hết món"}.</li>
              </ul>
              <Link to={`/menu/${item.id}`} className="text-link">Xem chi tiết món</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
