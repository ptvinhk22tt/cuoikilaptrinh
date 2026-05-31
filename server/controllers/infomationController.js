const db = require("../config/db");

async function hasUserPhoneColumn() {
  const [columns] = await db.query("SHOW COLUMNS FROM users LIKE 'phone'");
  return columns.length > 0;
}

function customerSelect(hasPhone) {
  return `
    users.id,
    users.name,
    users.email,
    ${hasPhone ? "users.phone" : "NULL AS phone"},
    users.created_at,
    COUNT(reservations.id) AS reservation_count,
    COALESCE(SUM(CASE WHEN reservations.status = 'confirmed' THEN 1 ELSE 0 END), 0) AS confirmed_count,
    COALESCE(SUM(CASE WHEN reservations.status = 'pending' THEN 1 ELSE 0 END), 0) AS pending_count
  `;
}

async function getInfomation(req, res) {
  try {
    const hasPhone = await hasUserPhoneColumn();
    const [rows] = await db.query(`
      SELECT
        ${customerSelect(hasPhone)}
      FROM users
      LEFT JOIN reservations ON reservations.email = users.email
      WHERE users.role = 'customer'
      GROUP BY users.id, users.name, users.email, ${hasPhone ? "users.phone," : ""} users.created_at
      ORDER BY users.created_at DESC, users.id DESC
    `);

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Khong the lay thong tin khach hang.", error: error.message });
  }
}

async function getCustomerById(req, res) {
  try {
    const hasPhone = await hasUserPhoneColumn();
    const [rows] = await db.query(
      `
      SELECT
        ${customerSelect(hasPhone)}
      FROM users
      LEFT JOIN reservations ON reservations.email = users.email
      WHERE users.id = ? AND users.role = 'customer'
      GROUP BY users.id, users.name, users.email, ${hasPhone ? "users.phone," : ""} users.created_at
      LIMIT 1
      `,
      [req.params.id]
    );

    if (!rows[0]) return res.status(404).json({ message: "Khong tim thay khach hang." });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Khong the lay thong tin khach hang.", error: error.message });
  }
}

async function getMyInfomation(req, res) {
  try {
    const hasPhone = await hasUserPhoneColumn();
    const [rows] = await db.query(
      `
      SELECT
        ${customerSelect(hasPhone)}
      FROM users
      LEFT JOIN reservations ON reservations.email = users.email
      WHERE users.id = ? AND users.role = 'customer'
      GROUP BY users.id, users.name, users.email, ${hasPhone ? "users.phone," : ""} users.created_at
      LIMIT 1
      `,
      [req.user.id]
    );

    if (!rows[0]) return res.status(404).json({ message: "Khong tim thay thong tin tai khoan." });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Khong the lay thong tin tai khoan.", error: error.message });
  }
}

async function updateMyInfomation(req, res) {
  try {
    const { name, phone } = req.body;
    if (!name) return res.status(400).json({ message: "Ho ten la bat buoc." });

    const hasPhone = await hasUserPhoneColumn();
    const fields = ["name = ?"];
    const params = [name];

    if (hasPhone) {
      fields.push("phone = ?");
      params.push(phone || null);
    }

    params.push(req.user.id);
    const [result] = await db.query(`UPDATE users SET ${fields.join(", ")} WHERE id = ? AND role = 'customer'`, params);

    if (!result.affectedRows) return res.status(404).json({ message: "Khong tim thay thong tin tai khoan." });
    res.json({ message: "Da cap nhat thong tin khach hang." });
  } catch (error) {
    res.status(500).json({ message: "Khong the cap nhat thong tin khach hang.", error: error.message });
  }
}

module.exports = { getInfomation, getCustomerById, getMyInfomation, updateMyInfomation };
