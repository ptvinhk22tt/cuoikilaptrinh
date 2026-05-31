const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const menuRoutes = require("./routes/menuRoutes");
const tableRoutes = require("./routes/tableRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const contactRoutes = require("./routes/contactRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const infomationRoutes = require("./routes/infomationRoutes");

const app = express();
const PORT = process.env.PORT || 5002;
const server = http.createServer(app);
const allowedOrigins = new Set([
  "http://localhost",
  "http://localhost:5174",
  "http://127.0.0.1",
  "http://127.0.0.1:5174"
]);

function allowLocalOrigin(origin, callback) {
  if (!origin || allowedOrigins.has(origin)) {
    callback(null, true);
    return;
  }

  callback(new Error("Origin khong duoc phep."));
}

const io = new Server(server, {
  cors: {
    origin: allowLocalOrigin,
    methods: ["GET", "POST"]
  }
});
app.set("io", io);

const chatRooms = new Map();

function getPublicRooms() {
  return Array.from(chatRooms.values())
    .map((room) => ({
      id: room.id,
      customerName: room.customerName,
      customerEmail: room.customerEmail,
      lastMessage: room.messages[room.messages.length - 1] || null,
      unreadForAdmin: room.unreadForAdmin,
      updatedAt: room.updatedAt
    }))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

function createMessage(sender, text) {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    sender,
    text,
    createdAt: new Date().toISOString()
  };
}

app.use(cors({ origin: allowLocalOrigin }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "RESTAURANT V API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/infomation", infomationRoutes);
app.use("/api/information", infomationRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "API endpoint khong ton tai." });
});

app.use((error, req, res, next) => {
  res.status(500).json({ message: "Loi server.", error: error.message });
});

io.on("connection", (socket) => {
  socket.on("customer:joinReservations", ({ email } = {}) => {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail) return;
    socket.join(`customer:${cleanEmail}`);
  });

  socket.on("customer:join", ({ roomId, customerName, customerEmail } = {}, callback) => {
    const id = roomId || `room-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const existing = chatRooms.get(id);
    const room = existing || {
      id,
      customerName: customerName || "Khách hàng",
      customerEmail: customerEmail || "",
      messages: [
        createMessage("admin", "Xin chào, V Restaurant có thể hỗ trợ gì cho bạn?")
      ],
      unreadForAdmin: 0,
      updatedAt: new Date().toISOString()
    };

    room.customerName = customerName || room.customerName;
    room.customerEmail = customerEmail || room.customerEmail;
    chatRooms.set(id, room);
    socket.join(id);
    socket.emit("chat:history", room);
    io.to("admins").emit("admin:rooms", getPublicRooms());
    if (callback) callback({ roomId: id });
  });

  socket.on("admin:join", () => {
    socket.join("admins");
    socket.emit("admin:rooms", getPublicRooms());
  });

  socket.on("admin:openRoom", (roomId) => {
    const room = chatRooms.get(roomId);
    if (!room) return;
    room.unreadForAdmin = 0;
    socket.join(roomId);
    socket.emit("chat:history", room);
    io.to("admins").emit("admin:rooms", getPublicRooms());
  });

  socket.on("chat:message", ({ roomId, sender, text }) => {
    const cleanText = String(text || "").trim();
    if (!roomId || !cleanText) return;

    const room = chatRooms.get(roomId);
    if (!room) return;

    const message = createMessage(sender === "admin" ? "admin" : "customer", cleanText);
    room.messages.push(message);
    room.updatedAt = message.createdAt;
    if (message.sender === "customer") room.unreadForAdmin += 1;

    io.to(roomId).emit("chat:message", { roomId, message });
    io.to("admins").emit("admin:rooms", getPublicRooms());
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
