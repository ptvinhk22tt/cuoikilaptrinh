const db = require("../config/db");

async function getMenuItems(req, res) {
  try {
    const { search, category } = req.query;
    const params = [];
    const filters = [];

    if (search) {
      filters.push("(name LIKE ? OR description LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }

    if (category && category !== "all") {
      filters.push("category = ?");
      params.push(category);
    }

    const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    const [rows] = await db.query(`SELECT * FROM menu_items ${where} ORDER BY id DESC`, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Khong the lay danh sach mon an.", error: error.message });
  }
}

async function getMenuItemById(req, res) {
  try {
    const [rows] = await db.query("SELECT * FROM menu_items WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: "Khong tim thay mon an." });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Khong the lay mon an.", error: error.message });
  }
}

async function createMenuItem(req, res) {
  try {
    const { name, description, price, image, category, status } = req.body;
    if (!name || !price || !category) {
      return res.status(400).json({ message: "Ten mon, gia va danh muc la bat buoc." });
    }

    const [result] = await db.query(
      "INSERT INTO menu_items (name, description, price, image, category, status) VALUES (?, ?, ?, ?, ?, ?)",
      [name, description || "", price, image || "", category, status || "available"]
    );

    res.status(201).json({ message: "Da them mon an.", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Khong the them mon an.", error: error.message });
  }
}

async function updateMenuItem(req, res) {
  try {
    const { name, description, price, image, category, status } = req.body;
    const [result] = await db.query(
      "UPDATE menu_items SET name = ?, description = ?, price = ?, image = ?, category = ?, status = ? WHERE id = ?",
      [name, description, price, image, category, status, req.params.id]
    );

    if (!result.affectedRows) return res.status(404).json({ message: "Khong tim thay mon an." });
    res.json({ message: "Da cap nhat mon an." });
  } catch (error) {
    res.status(500).json({ message: "Khong the cap nhat mon an.", error: error.message });
  }
}

async function deleteMenuItem(req, res) {
  try {
    const [result] = await db.query("DELETE FROM menu_items WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Khong tim thay mon an." });
    res.json({ message: "Da xoa mon an." });
  } catch (error) {
    res.status(500).json({ message: "Khong the xoa mon an.", error: error.message });
  }
}

module.exports = { getMenuItems, getMenuItemById, createMenuItem, updateMenuItem, deleteMenuItem };
