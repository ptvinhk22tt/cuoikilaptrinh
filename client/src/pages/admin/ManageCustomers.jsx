import { useEffect, useMemo, useState } from "react";
import { authService } from "../../services/authService";

export default function ManageCustomers() {
  const [customers, setCustomers] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const filteredCustomers = useMemo(() => {
    const cleanKeyword = keyword.trim().toLowerCase();
    if (!cleanKeyword) return customers;

    return customers.filter((customer) =>
      `${customer.name} ${customer.email} ${customer.phone || ""}`.toLowerCase().includes(cleanKeyword)
    );
  }, [customers, keyword]);

  const confirmedCount = useMemo(
    () => customers.reduce((total, customer) => total + Number(customer.confirmed_count || 0), 0),
    [customers]
  );

  async function loadCustomers() {
    setLoading(true);
    setMessage("");
    try {
      const response = await authService.getCustomers();
      setCustomers(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể tải danh sách tài khoản khách hàng.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  async function removeCustomer(id) {
    if (!window.confirm("Xóa tài khoản khách hàng này?")) return;

    try {
      await authService.deleteCustomer(id);
      setCustomers((current) => current.filter((customer) => customer.id !== id));
      setMessage("Đã xóa tài khoản khách hàng.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể xóa tài khoản khách hàng.");
    }
  }

  return (
    <div className="admin-customer-page">
      <section className="admin-page-head">
        <div>
          <h1>Quản lý tài khoản khách hàng</h1>
          <p>Theo dõi tài khoản khách đã đăng ký, số lượt đặt bàn và trạng thái xác nhận.</p>
        </div>
        <div className="admin-mini-stats glass-card">
          <div><strong>{customers.length}</strong><span>Tài khoản</span></div>
          <div><strong>{confirmedCount}</strong><span>Đã xác nhận</span></div>
        </div>
      </section>

      <section className="admin-filter-panel glass-card customer-filter-panel">
        <div className="admin-search">
          <span className="material-symbols-outlined">search</span>
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Tìm theo tên hoặc email"
          />
        </div>
        <button className="admin-secondary" type="button" onClick={loadCustomers}>
          <span className="material-symbols-outlined">refresh</span>
        </button>
      </section>

      {message && <p className="form-message admin-message">{message}</p>}

      <section className="admin-table-panel glass-card">
        <table className="admin-food-table admin-customer-table">
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>Email</th>
              <th>Điện thoại</th>
              <th>Ngày đăng ký</th>
              <th>Đặt bàn</th>
              <th>Đã xác nhận</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((customer) => (
              <tr key={customer.id}>
                <td>
                  <strong className="admin-dish-name">{customer.name}</strong>
                  <span className="admin-dish-desc">Mã khách hàng #{customer.id}</span>
                </td>
                <td>{customer.email}</td>
                <td>{customer.phone || "-"}</td>
                <td>{new Date(customer.created_at).toLocaleString("vi-VN")}</td>
                <td>{Number(customer.reservation_count || 0)}</td>
                <td>{Number(customer.confirmed_count || 0)}</td>
                <td>
                  <div className="admin-row-actions">
                    <button onClick={() => removeCustomer(customer.id)} title="Xóa tài khoản">
                      <span className="material-symbols-outlined">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!filteredCustomers.length && (
              <tr>
                <td colSpan="7">{loading ? "Đang tải..." : "Chưa có tài khoản khách hàng phù hợp."}</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
