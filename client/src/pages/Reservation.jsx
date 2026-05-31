import ReservationForm from "../components/ReservationForm.jsx";

const steps = [
  { icon: "edit_calendar", title: "Chọn thời gian", text: "Điền ngày, giờ và số lượng khách phù hợp với buổi dùng bữa." },
  { icon: "verified", title: "Nhà hàng xác nhận", text: "Đội ngũ lễ tân kiểm tra bàn trống và liên hệ xác nhận." },
  { icon: "wine_bar", title: "Tận hưởng bữa tối", text: "Không gian, món ăn và phục vụ được chuẩn bị trước khi bạn đến." }
];

export default function Reservation() {
  return (
    <section className="reservation-page">
      <div className="reservation-hero">
        <div>
          <span className="eyebrow">Reservation</span>
          <h1>Đặt bàn cho khoảnh khắc đáng nhớ</h1>
          <p>
            Chọn thời gian phù hợp, để lại thông tin liên hệ và V Restaurant sẽ chuẩn bị
            không gian tốt nhất cho buổi dùng bữa của bạn.
          </p>
        </div>
        <div className="reservation-note glass-card">
          <span className="material-symbols-outlined">concierge</span>
          <strong>Ưu tiên xác nhận trong ngày</strong>
          <p>Đơn đặt bàn mới sẽ được đưa vào danh sách chờ xác nhận của admin ngay khi gửi.</p>
        </div>
      </div>

      <div className="reservation-layout">
        <div className="reservation-form-card glass-card">
          <div className="reservation-form-head">
            <h2>Thông tin đặt bàn</h2>
            <p>Vui lòng nhập chính xác số điện thoại và email để nhà hàng liên hệ xác nhận.</p>
          </div>
          <ReservationForm />
        </div>

        <aside className="reservation-side">
          {steps.map((step, index) => (
            <article className="reservation-step glass-card" key={step.title}>
              <span className="step-number">{index + 1}</span>
              <span className="material-symbols-outlined">{step.icon}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
          <div className="reservation-policy glass-card">
            <h3>Lưu ý lịch sự</h3>
            <p>Nhà hàng giữ bàn trong 15 phút kể từ giờ hẹn. Với nhóm từ 8 khách, vui lòng ghi chú yêu cầu phòng riêng nếu cần.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
