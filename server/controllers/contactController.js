const db = require("../config/db");

async function createContact(req, res) {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "Vui long nhap day du thong tin lien he." });
    }

    const [result] = await db.query(
      "INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)",
      [name, email, message]
    );

    res.status(201).json({ message: "Cam on ban da lien he voi nha hang.", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Khong the gui lien he.", error: error.message });
  }
}

module.exports = { createContact };
