import { useEffect, useRef, useState } from "react";
import socket from "../../services/socket";

const quickReplies = [
  "Nhà hàng đã ghi nhận yêu cầu của quý khách.",
  "Bên em sẽ kiểm tra bàn trống và phản hồi ngay.",
  "Quý khách vui lòng cho em xin thời gian đặt bàn mong muốn.",
  "Yêu cầu đặc biệt đã được chuyển đến bộ phận phục vụ."
];

function formatTime(value) {
  return new Date(value).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function relativeTime(value) {
  if (!value) return "Mới";
  const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút`;
  return `${Math.round(minutes / 60)} giờ`;
}

export default function AdminChat() {
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const activeRoomRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    activeRoomRef.current = activeRoom;
  }, [activeRoom]);

  useEffect(() => {
    if (!socket.connected) socket.connect();
    socket.emit("admin:join");

    function handleRooms(data) {
      setRooms(data || []);
    }

    function handleHistory(room) {
      setActiveRoom(room);
      setMessages(room.messages || []);
    }

    function handleMessage({ roomId, message }) {
      if (activeRoomRef.current?.id !== roomId) return;
      setMessages((current) => {
        if (current.some((item) => item.id === message.id)) return current;
        return [...current, message];
      });
    }

    socket.on("admin:rooms", handleRooms);
    socket.on("chat:history", handleHistory);
    socket.on("chat:message", handleMessage);

    return () => {
      socket.off("admin:rooms", handleRooms);
      socket.off("chat:history", handleHistory);
      socket.off("chat:message", handleMessage);
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const filteredRooms = rooms.filter((room) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return `${room.customerName} ${room.customerEmail} ${room.lastMessage?.text || ""}`.toLowerCase().includes(query);
  });

  function openRoom(room) {
    socket.emit("admin:openRoom", room.id);
  }

  function sendMessage(event) {
    event.preventDefault();
    if (!text.trim() || !activeRoom) return;
    socket.emit("chat:message", { roomId: activeRoom.id, sender: "admin", text });
    setText("");
    if (inputRef.current) inputRef.current.style.height = "auto";
  }

  function resizeInput(event) {
    setText(event.target.value);
    event.target.style.height = "auto";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 132)}px`;
  }

  function useQuickReply(reply) {
    setText(reply);
    inputRef.current?.focus();
  }

  return (
    <div className="admin-chat-page luxury-admin-chat">
      <section className="admin-page-head">
        <div>
          <span className="eyebrow">Guest Support</span>
          <h1>Chat realtime</h1>
          <p>Nhận và phản hồi tin nhắn từ khách hàng ngay lập tức, không cần reload trang.</p>
        </div>
        <div className="admin-mini-stats glass-card">
          <div><strong>{rooms.length}</strong><span>Cuộc trò chuyện</span></div>
          <div><strong>{rooms.reduce((sum, room) => sum + room.unreadForAdmin, 0)}</strong><span>Chưa đọc</span></div>
        </div>
      </section>

      <section className="admin-chat-shell luxury-admin-chat-shell glass-card">
        <aside className="admin-chat-rooms luxury-chat-rooms">
          <div className="admin-chat-search">
            <span className="material-symbols-outlined">search</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm khách..." />
          </div>

          <div className="room-list custom-scrollbar">
            {filteredRooms.length === 0 && <p className="empty-chat">Chưa có cuộc trò chuyện phù hợp.</p>}
            {filteredRooms.map((room) => (
              <button className={activeRoom?.id === room.id ? "active" : ""} key={room.id} onClick={() => openRoom(room)}>
                <span className="room-avatar">{room.customerName?.slice(0, 1).toUpperCase() || "K"}</span>
                <strong>{room.customerName || "Khách hàng"}</strong>
                <small>{relativeTime(room.updatedAt)}</small>
                <em>{room.lastMessage?.text || "Chưa có tin nhắn"}</em>
                {room.unreadForAdmin > 0 && <i>{room.unreadForAdmin}</i>}
              </button>
            ))}
          </div>
        </aside>

        <div className="admin-chat-window luxury-chat-window">
          {!activeRoom ? (
            <div className="chat-placeholder">
              <span className="material-symbols-outlined">forum</span>
              <p>Chọn một cuộc trò chuyện để bắt đầu phản hồi.</p>
            </div>
          ) : (
            <>
              <div className="luxury-chat-header admin-active-chat-header">
                <div className="chat-avatar">
                  <span>{activeRoom.customerName?.slice(0, 1).toUpperCase() || "K"}</span>
                  <i />
                </div>
                <div>
                  <h2>{activeRoom.customerName || "Khách hàng"}</h2>
                  <p>{activeRoom.customerEmail || "Khách chưa để lại email"}</p>
                </div>
                <button type="button" aria-label="Tùy chọn">
                  <span className="material-symbols-outlined">more_vert</span>
                </button>
              </div>

              <div className="chat-messages luxury-chat-messages admin-chat-messages custom-scrollbar" ref={listRef}>
                <div className="chat-date-pill">Hôm nay</div>
                {messages.map((message) => (
                  <div className={`chat-bubble ${message.sender}`} key={message.id}>
                    <span>{message.sender === "admin" ? "Admin" : activeRoom.customerName}</span>
                    <p>{message.text}</p>
                    <small>{formatTime(message.createdAt)}</small>
                  </div>
                ))}
              </div>

              <form className="luxury-chat-compose admin-compose" onSubmit={sendMessage}>
                <button type="button" aria-label="Đính kèm">
                  <span className="material-symbols-outlined">add_circle</span>
                </button>
                <textarea
                  ref={inputRef}
                  value={text}
                  onChange={resizeInput}
                  placeholder="Nhập phản hồi..."
                  rows="1"
                />
                <button className="send-button" aria-label="Gửi phản hồi">
                  <span className="material-symbols-outlined">send</span>
                </button>
              </form>

              <div className="quick-replies">
                {quickReplies.map((reply) => (
                  <button type="button" key={reply} onClick={() => useQuickReply(reply)}>
                    {reply}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
