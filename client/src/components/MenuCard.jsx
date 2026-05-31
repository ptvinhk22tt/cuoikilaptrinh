import { Link } from "react-router-dom";

const categoryNames = {
  appetizer: "Khai vị",
  main: "Món chính",
  drink: "Đồ uống",
  dessert: "Tráng miệng"
};

export default function MenuCard({ item }) {
  return (
    <article className="menu-card">
      <img src={item.image} alt={item.name} />
      <div className="menu-card-body">
        <span className="tag">{categoryNames[item.category] || item.category}</span>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <div className="card-row">
          <strong>{Number(item.price).toLocaleString("vi-VN")}đ</strong>
          <Link to={`/menu/${item.id}`} className="text-link">Chi tiết</Link>
        </div>
      </div>
    </article>
  );
}
