const statusNames = {
  available: "Trống",
  reserved: "Đã đặt",
  serving: "Đang phục vụ"
};

export default function TableCard({ table }) {
  return (
    <article className="table-card">
      <h3>{table.table_name}</h3>
      <p>{table.capacity} khách</p>
      <span className={`status ${table.status}`}>{statusNames[table.status]}</span>
    </article>
  );
}
