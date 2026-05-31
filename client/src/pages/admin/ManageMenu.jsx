import { useEffect, useMemo, useRef, useState } from "react";
import { menuService } from "../../services/menuService";

const blank = { name: "", description: "", price: "", image: "", category: "main", status: "available" };
const categoryNames = { appetizer: "Khai vị", main: "Món chính", drink: "Đồ uống", dessert: "Tráng miệng" };

export default function ManageMenu() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const formRef = useRef(null);

  function loadData() {
    menuService.getAll().then((res) => setItems(res.data));
  }

  useEffect(loadData, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "all" || item.category === category;
      const matchesStatus = status === "all" || item.status === status;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, search, category, status]);

  const activeCount = items.filter((item) => item.status === "available").length;
  const outCount = items.filter((item) => item.status === "out_of_stock").length;

  function edit(item) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      price: item.price,
      image: item.image,
      category: item.category,
      status: item.status
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetForm() {
    setForm(blank);
    setEditingId(null);
  }

  async function submit(event) {
    event.preventDefault();
    if (editingId) await menuService.update(editingId, form);
    else await menuService.create(form);
    resetForm();
    loadData();
  }

  async function remove(id) {
    if (window.confirm("Xóa món ăn này?")) {
      await menuService.remove(id);
      loadData();
    }
  }

  return (
    <div className="admin-food-page">
      <section className="admin-page-head">
        <div>
          <h1>Quản lý món ăn</h1>
          <p>Quản lý thực đơn, hình ảnh, giá và trạng thái phục vụ của từng món ăn.</p>
        </div>
        <div className="admin-mini-stats glass-card">
          <div><strong>{activeCount}</strong><span>Còn món</span></div>
          <div><strong>{outCount}</strong><span>Hết món</span></div>
        </div>
      </section>

      <section className="admin-filter-panel glass-card">
        <div className="admin-search">
          <span className="material-symbols-outlined">search</span>
          <input placeholder="Tìm tên món hoặc mô tả..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">Tất cả danh mục</option>
          <option value="appetizer">Khai vị</option>
          <option value="main">Món chính</option>
          <option value="drink">Đồ uống</option>
          <option value="dessert">Tráng miệng</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Tất cả trạng thái</option>
          <option value="available">Còn món</option>
          <option value="out_of_stock">Hết món</option>
        </select>
        <button className="icon-button" onClick={() => { setSearch(""); setCategory("all"); setStatus("all"); }}>
          <span className="material-symbols-outlined">filter_alt_off</span>
        </button>
      </section>

      <form className="admin-dish-form glass-card" onSubmit={submit} ref={formRef}>
        <h2>{editingId ? "Sửa món ăn" : "Thêm món mới"}</h2>
        <input placeholder="Tên món" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Giá" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        <input placeholder="Link ảnh" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="appetizer">Khai vị</option>
          <option value="main">Món chính</option>
          <option value="drink">Đồ uống</option>
          <option value="dessert">Tráng miệng</option>
        </select>
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option value="available">Còn món</option>
          <option value="out_of_stock">Hết món</option>
        </select>
        <textarea placeholder="Mô tả chi tiết món ăn" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="admin-form-actions">
          <button className="admin-primary">{editingId ? "Cập nhật món" : "Thêm món"}</button>
          {editingId && <button type="button" className="admin-secondary" onClick={resetForm}>Hủy sửa</button>}
        </div>
      </form>

      <section className="admin-table-panel glass-card">
        <table className="admin-food-table">
          <thead>
            <tr>
              <th>Ảnh món</th>
              <th>Thông tin món</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => (
              <tr key={item.id}>
                <td><img className="admin-dish-image" src={item.image} alt={item.name} /></td>
                <td>
                  <strong className="admin-dish-name">{item.name}</strong>
                  <span className="admin-dish-desc">{item.description}</span>
                </td>
                <td><span className="admin-pill">{categoryNames[item.category]}</span></td>
                <td><strong className="admin-price">{Number(item.price).toLocaleString("vi-VN")}đ</strong></td>
                <td>
                  <span className={`admin-stock ${item.status}`}>
                    <i />{item.status === "available" ? "Còn món" : "Hết món"}
                  </span>
                </td>
                <td>
                  <div className="admin-row-actions">
                    <button onClick={() => edit(item)} title="Sửa món"><span className="material-symbols-outlined">edit</span></button>
                    <button onClick={() => remove(item.id)} title="Xóa món"><span className="material-symbols-outlined">delete</span></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="admin-pagination">
          <p>Đang hiển thị {filteredItems.length} / {items.length} món</p>
          <div>
            <button disabled><span className="material-symbols-outlined">chevron_left</span></button>
            <button className="active">1</button>
            <button><span className="material-symbols-outlined">chevron_right</span></button>
          </div>
        </div>
      </section>
    </div>
  );
}
