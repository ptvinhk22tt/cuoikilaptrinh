const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { JWT_SECRET } = require("../middleware/authMiddleware");

async function ensureUserPhoneColumn() {
  const [columns] = await db.query("SHOW COLUMNS FROM users LIKE 'phone'");
  if (columns.length) return;

  try {
    await db.query("ALTER TABLE users ADD COLUMN phone VARCHAR(20) DEFAULT NULL AFTER email");
  } catch (error) {
    if (error.code !== "ER_DUP_FIELDNAME") throw error;
  }
}

function cleanCustomerInput(data) {
  return {
    name: String(data.name || "").trim(),
    email: String(data.email || "").trim().toLowerCase(),
    password: String(data.password || ""),
    phone: String(data.phone || "").trim()
  };
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Vui long nhap email va mat khau." });
    }

    const [users] = await db.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
    const user = users[0];

    if (!user) {
      return res.status(401).json({ message: "Email hoac mat khau khong dung." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch || user.role !== "admin") {
      return res.status(401).json({ message: "Email hoac mat khau khong dung." });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Dang nhap thanh cong.",
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Loi dang nhap.", error: error.message });
  }
}

async function customerLogin(req, res) {
  try {
    await ensureUserPhoneColumn();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ message: "Vui long nhap email va mat khau." });
    }

    const [users] = await db.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
    const user = users[0];

    if (!user) {
      return res.status(401).json({ message: "Email hoac mat khau khong dung." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch || user.role !== "customer") {
      return res.status(401).json({ message: "Email hoac mat khau khong dung." });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Dang nhap thanh cong.",
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone || null, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Loi dang nhap.", error: error.message });
  }
}

async function registerCustomer(req, res) {
  try {
    await ensureUserPhoneColumn();
    const { name, email, password, phone } = cleanCustomerInput(req.body);

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Vui long nhap day du thong tin." });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Email khong hop le." });
    }

    if (phone && !/^[0-9+\-\s]{8,15}$/.test(phone)) {
      return res.status(400).json({ message: "So dien thoai khong hop le." });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: "Mat khau toi thieu 6 ky tu." });
    }

    const [existing] = await db.query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (existing.length) {
      return res.status(409).json({ message: "Email da duoc su dung." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, 'customer')",
      [name, email, phone || null, hashedPassword]
    );

    const user = { id: result.insertId, name, email, phone: phone || null, role: "customer" };
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      message: "Dang ky thanh cong.",
      token,
      user
    });
  } catch (error) {
    res.status(500).json({ message: "Loi dang ky.", error: error.message });
  }
}

async function getCustomers(req, res) {
  try {
    await ensureUserPhoneColumn();
    const [rows] = await db.query(`
      SELECT
        users.id,
        users.name,
        users.email,
        users.phone,
        users.created_at,
        COUNT(reservations.id) AS reservation_count,
        COALESCE(SUM(CASE WHEN reservations.status = 'confirmed' THEN 1 ELSE 0 END), 0) AS confirmed_count
      FROM users
      LEFT JOIN reservations ON reservations.email = users.email
      WHERE users.role = 'customer'
      GROUP BY users.id, users.name, users.email, users.phone, users.created_at
      ORDER BY users.created_at DESC, users.id DESC
    `);

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Không thể lấy danh sách tài khoản khách hàng.", error: error.message });
  }
}

async function deleteCustomer(req, res) {
  try {
    const [existing] = await db.query("SELECT id, role FROM users WHERE id = ? LIMIT 1", [req.params.id]);
    const user = existing[0];

    if (!user || user.role !== "customer") {
      return res.status(404).json({ message: "Không tìm thấy tài khoản khách hàng." });
    }

    await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    res.json({ message: "Đã xóa tài khoản khách hàng." });
  } catch (error) {
    res.status(500).json({ message: "Không thể xóa tài khoản khách hàng.", error: error.message });
  }
}

module.exports = { login, customerLogin, registerCustomer, getCustomers, deleteCustomer };
