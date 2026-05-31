import { useEffect, useRef, useState } from "react";
import { authService } from "../services/authService";
import socket from "../services/socket";

const suggestedQuestions = [
  "Nhà hàng còn bàn cho 2 người tối nay không?",
  "Tôi muốn đặt bàn gần cửa sổ được không?",
  "Nhà hàng có món phù hợp cho người ăn chay không?",
  "Có thể chuẩn bị bánh hoặc hoa cho dịp kỷ niệm không?",
  "Thời gian phục vụ bữa tối bắt đầu từ mấy giờ?"
];

function formatTime(value) {
  return new Date(value).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function getInitialCustomer() {
  try {
    return authService.getCustomer();
  } catch {
    return null;
  }
}

export default function RealtimeChatBox({ compact = false }) {
  const [customerUser, setCustomerUser] = useState(getInitialCustomer);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authMessage, setAuthMessage] = useState("");
  const [joined, setJoined] = useState(false);
  const [roomId, setRoomId] = useState(localStorage.getItem("chatRoomId") || "");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!customerUser) return undefined;
    if (!socket.connected) socket.connect();

    function handleHistory(room) {
      setRoomId(room.id);
      localStorage.setItem("chatRoomId", room.id);
      setMessages(room.messages || []);
      setJoined(true);
      setStatus("");
    }

    function handleMessage({ roomId: incomingRoomId, message }) {
      setMessages((current) => {
        const activeRoomId = roomId || localStorage.getItem("chatRoomId");
        if (incomingRoomId !== activeRoomId) return current;
        if (current.some((item) => item.id === message.id)) return current;
        return [...current, message];
      });
    }

    function handleConnect() {
      setStatus("");
      socket.emit("customer:join", {
        roomId,
        customerName: customerUser.name,
        customerEmail: customerUser.email
      });
    }

    function handleConnectError() {
      setStatus("Chưa kết nối được server chat. Hãy kiểm tra API tại localhost:5002.");
    }

    socket.on("chat:history", handleHistory);
    socket.on("chat:message", handleMessage);
    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);

    handleConnect();

    return () => {
      socket.off("chat:history", handleHistory);
      socket.off("chat:message", handleMessage);
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
    };
  }, [customerUser, roomId]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function handleAuthChange(event) {
    setAuthForm({ ...authForm, [event.target.name]: event.target.value });
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthMessage("");

    try {
      const response =
        authMode === "login"
          ? await authService.customerLogin({ email: authForm.email, password: authForm.password })
          : await authService.customerRegister(authForm);

      authService.saveCustomerSession(response.data);
      setCustomerUser(response.data.user);
      setAuthForm({ name: "", email: "", password: "" });
    } catch (error) {
      setAuthMessage(error.response?.data?.message || "Không thể xác thực tài khoản.");
    }
  }

  function logoutCustomer() {
    authService.customerLogout();
    setCustomerUser(null);
    setJoined(false);
    setRoomId("");
    setMessages([]);
    setStatus("");
  }

  function sendCurrentMessage(messageText = text) {
    const cleanText = messageText.trim();
    if (!cleanText || !joined || !roomId) return;

    socket.emit("chat:message", { roomId, sender: "customer", text: cleanText });
    setText("");
    if (inputRef.current) inputRef.current.style.height = "auto";
  }

  function submitMessage(event) {
    event.preventDefault();
    sendCurrentMessage();
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendCurrentMessage();
    }
  }

  function resizeInput(event) {
    setText(event.target.value);
    event.target.style.height = "auto";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 132)}px`;
  }

  function chooseSuggestedQuestion(question) {
    setText(question);
    inputRef.current?.focus();
  }

  if (!customerUser) {
    return (
      <div className={`realtime-chat-box ${compact ? "compact" : ""}`}>
        <form className="chat-join luxury-chat-join chat-auth-card" onSubmit={handleAuthSubmit}>
          <span className="material-symbols-outlined">account_circle</span>
          <h2>{authMode === "login" ? "Đăng nhập để chat" : "Tạo tài khoản chat"}</h2>
          <p>Bạn cần đăng nhập hoặc đăng ký tài khoản khách hàng trước khi trò chuyện với admin.</p>
          {authMode === "register" && (
            <label>
              Họ tên
              <input name="name" value={authForm.name} onChange={handleAuthChange} placeholder="Nguyễn Văn A" required />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" value={authForm.email} onChange={handleAuthChange} placeholder="you@email.com" required />
          </label>
          <label>
            Mật khẩu
            <input name="password" type="password" value={authForm.password} onChange={handleAuthChange} placeholder="Tối thiểu 6 ký tự" required />
          </label>
          <button className="btn primary">{authMode === "login" ? "Đăng nhập" : "Đăng ký"}</button>
          {authMessage && <p className="chat-status-message">{authMessage}</p>}
          <button
            className="chat-auth-switch"
            type="button"
            onClick={() => {
              setAuthMode(authMode === "login" ? "register" : "login");
              setAuthMessage("");
            }}
          >
            {authMode === "login" ? "Chưa có tài khoản? Đăng ký" : "Đã có tài khoản? Đăng nhập"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={`realtime-chat-box ${compact ? "compact" : ""}`}>
      <div className="luxury-chat-header">
        <div className="chat-avatar">
          <span>{customerUser.name?.slice(0, 1).toUpperCase() || "K"}</span>
          <i />
        </div>
        <div>
          <h2>V Restaurant Support</h2>
          <p>{joined ? `Đang chat với admin - ${customerUser.name}` : "Đang kết nối..."}</p>
        </div>
        <button className="chat-logout-button" type="button" onClick={logoutCustomer}>
          Đăng xuất
        </button>
      </div>

      <div className="chat-messages luxury-chat-messages custom-scrollbar" ref={listRef}>
        {status && <p className="chat-status-message">{status}</p>}
        {messages.map((message) => (
          <div className={`chat-bubble ${message.sender}`} key={message.id}>
            <span>{message.sender === "admin" ? "Admin" : "Bạn"}</span>
            <p>{message.text}</p>
            <small>{formatTime(message.createdAt)}</small>
          </div>
        ))}
      </div>

      <div className="suggested-questions custom-scrollbar">
        {suggestedQuestions.map((question) => (
          <button type="button" key={question} onClick={() => chooseSuggestedQuestion(question)}>
            {question}
          </button>
        ))}
      </div>

      <form className="luxury-chat-compose" onSubmit={submitMessage}>
        <button type="button" aria-label="Đính kèm">
          <span className="material-symbols-outlined">add_circle</span>
        </button>
        <textarea
          ref={inputRef}
          value={text}
          onChange={resizeInput}
          onKeyDown={handleKeyDown}
          placeholder="Nhập tin nhắn, Enter để gửi..."
          rows="1"
          disabled={!joined}
        />
        <button className="send-button" aria-label="Gửi tin nhắn" disabled={!joined}>
          <span className="material-symbols-outlined">send</span>
        </button>
      </form>
    </div>
  );
}
