import RealtimeChatBox from "../components/RealtimeChatBox.jsx";

export default function Chat() {
  return (
    <section className="chat-page">
      <div className="chat-hero">
        <span className="eyebrow">Chat trực tuyến</span>
        <h1>Trò chuyện realtime với quản trị viên</h1>
        <p>
          Đặt câu hỏi về bàn trống, thực đơn, tiệc riêng hoặc yêu cầu đặc biệt. Tin nhắn được gửi
          đến admin ngay lập tức mà không cần tải lại trang.
        </p>
      </div>

      <div className="chat-shell glass-card luxury-chat-shell">
        <RealtimeChatBox />
      </div>
    </section>
  );
}
