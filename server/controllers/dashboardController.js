const db = require("../config/db");

async function getStats(req, res) {
  try {
    const [[menu]] = await db.query("SELECT COUNT(*) AS totalMenu FROM menu_items");
    const [[tables]] = await db.query("SELECT COUNT(*) AS totalTables FROM restaurant_tables");
    const [[reservations]] = await db.query("SELECT COUNT(*) AS totalReservations FROM reservations");
    const [[pending]] = await db.query("SELECT COUNT(*) AS pendingReservations FROM reservations WHERE status = 'pending'");

    res.json({
      totalMenu: menu.totalMenu,
      totalTables: tables.totalTables,
      totalReservations: reservations.totalReservations,
      pendingReservations: pending.pendingReservations
    });
  } catch (error) {
    res.status(500).json({ message: "Khong the lay thong ke dashboard.", error: error.message });
  }
}

module.exports = { getStats };
