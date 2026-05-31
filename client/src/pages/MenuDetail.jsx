import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { menuService } from "../services/menuService";

export default function MenuDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);

  useEffect(() => {
    menuService.getById(id).then((res) => setItem(res.data)).catch(() => setItem(null));
  }, [id]);

  if (!item) return <section className="section page-section"><p>Đang tải món ăn...</p></section>;

  return (
    <section className="section split">
      <img className="detail-image" src={item.image} alt={item.name} />
      <div>
        <span className="eyebrow">Bếp trưởng gợi ý</span>
        <h1>{item.name}</h1>
        <h2 className="price">{Number(item.price).toLocaleString("vi-VN")}đ</h2>
        <p>{item.description}</p>
        <h3>Thành phần chính</h3>
        <p>Nguyên liệu tươi theo mùa, sốt đặc trưng của bếp trưởng và rau củ chọn lọc.</p>
        <h3>Gợi ý món ăn kèm</h3>
        <p>Phù hợp dùng cùng salad khai vị, rượu vang nhẹ hoặc trà trái cây thanh mát.</p>
        <Link to="/reservation" className="btn primary">Đặt bàn để thưởng thức</Link>
      </div>
    </section>
  );
}
