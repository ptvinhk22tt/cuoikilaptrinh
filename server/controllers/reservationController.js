const db = require("../config/db");

function validateReservation(data) {
  const required = ["customer_name", "phone", "email", "reservation_date", "reservation_time", "number_of_guests"];
  const missing = required.filter((field) => !data[field]);

  if (missing.length) return "Vui long nhap day du thong tin dat ban.";
  if (!/^[0-9+\-\s]{8,15}$/.test(data.phone)) return "So dien thoai khong hop le.";
  if (!/^\S+@\S+\.\S+$/.test(data.email)) return "Email khong hop le.";
  if (Number(data.number_of_guests) < 1) return "So luong khach phai lon hon 0.";

  return null;
}

async function getReservations(req, res) {
  try {
    const [rows] = await db.query(`
      SELECT * FROM reservations
      ORDER BY
        CASE WHEN status = 'pending' THEN 0 ELSE 1 END,
        created_at DESC,
        id DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Khong the lay danh sach dat ban.", error: error.message });
  }
}

async function getCustomerReservations(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT * FROM reservations
      WHERE email = ?
      ORDER BY created_at DESC, id DESC`,
      [req.user.email]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Khong the lay thong tin dat ban cua ban.", error: error.message });
  }
}

async function createReservation(req, res) {
  try {
    const errorMessage = validateReservation(req.body);
    if (errorMessage) return res.status(400).json({ message: errorMessage });

    const { customer_name, phone, email, reservation_date, reservation_time, number_of_guests, note } = req.body;
    const [result] = await db.query(
      `INSERT INTO reservations
      (customer_name, phone, email, reservation_date, reservation_time, number_of_guests, note, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [customer_name, phone, email, reservation_date, reservation_time, number_of_guests, note || ""]
    );

    res.status(201).json({ message: "Dat ban thanh cong. Nha hang se lien he xac nhan som.", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Khong the tao don dat ban.", error: error.message });
  }
}

async function updateReservationStatus(req, res) {
  try {
    const { status } = req.body;
    const allowed = ["pending", "confirmed", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Trang thai dat ban khong hop le." });
    }

    const [result] = await db.query("UPDATE reservations SET status = ? WHERE id = ?", [status, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Khong tim thay don dat ban." });

    const [[reservation]] = await db.query("SELECT * FROM reservations WHERE id = ? LIMIT 1", [req.params.id]);
    const io = req.app.get("io");
    if (io && reservation) {
      io.to(`customer:${String(reservation.email).toLowerCase()}`).emit("reservation:status", {
        reservation,
        invoice: {
          code: `RV-${String(reservation.id).padStart(5, "0")}`,
          customerName: reservation.customer_name,
          phone: reservation.phone,
          email: reservation.email,
          date: reservation.reservation_date,
          time: reservation.reservation_time,
          guests: reservation.number_of_guests,
          note: reservation.note || "",
          status: reservation.status,
          location: "V Restaurant, 123 Lê Lợi, Quận 1, TP. Hồ Chí Minh"
        },
        updatedAt: new Date().toISOString()
      });
    }

    res.json({ message: "Da cap nhat trang thai dat ban.", reservation });
  } catch (error) {
    res.status(500).json({ message: "Khong the cap nhat dat ban.", error: error.message });
  }
}

async function deleteReservation(req, res) {
  try {
    const [result] = await db.query("DELETE FROM reservations WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Khong tim thay don dat ban." });
    res.json({ message: "Da xoa don dat ban." });
  } catch (error) {
    res.status(500).json({ message: "Khong the xoa don dat ban.", error: error.message });
  }
}

module.exports = { getReservations, getCustomerReservations, createReservation, updateReservationStatus, deleteReservation };
