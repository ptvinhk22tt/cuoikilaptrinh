const db = require("../config/db");

const defaultTables = Array.from({ length: 30 }, (_, index) => {
  const tableNumber = index + 1;
  const capacity = tableNumber <= 8 ? 2 : tableNumber <= 20 ? 4 : tableNumber <= 27 ? 6 : 10;

  return {
    table_name: `Bàn ${String(tableNumber).padStart(2, "0")}`,
    capacity,
    status: "available"
  };
});

async function ensureDefaultTables() {
  const [[{ total }]] = await db.query("SELECT COUNT(*) AS total FROM restaurant_tables");
  if (Number(total) >= 30) return;

  const [existingRows] = await db.query("SELECT table_name FROM restaurant_tables");
  const existingNames = new Set(existingRows.map((row) => row.table_name));
  const missingTables = defaultTables.filter((table) => !existingNames.has(table.table_name));
  const tablesToInsert = missingTables.slice(0, 30 - Number(total));

  if (!tablesToInsert.length) return;

  await db.query(
    "INSERT INTO restaurant_tables (table_name, capacity, status) VALUES ?",
    [tablesToInsert.map((table) => [table.table_name, table.capacity, table.status])]
  );
}

function formatDateOnly(value) {
  return new Date(value).toISOString().slice(0, 10);
}

function buildActualTableStatus(tables, reservations) {
  const assignedTableIds = new Set();
  const sortedTables = [...tables].sort((a, b) => a.capacity - b.capacity || a.id - b.id);
  const sortedReservations = [...reservations].sort((a, b) => {
    const dateCompare = String(a.reservation_date).localeCompare(String(b.reservation_date));
    if (dateCompare) return dateCompare;
    return String(a.reservation_time).localeCompare(String(b.reservation_time));
  });

  const tableAssignments = new Map();

  sortedReservations.forEach((reservation) => {
    const matchedTable = sortedTables.find(
      (table) => !assignedTableIds.has(table.id) && Number(table.capacity) >= Number(reservation.number_of_guests)
    );

    if (!matchedTable) return;

    assignedTableIds.add(matchedTable.id);
    tableAssignments.set(matchedTable.id, reservation);
  });

  return tables.map((table) => {
    const activeReservation = tableAssignments.get(table.id);

    if (!activeReservation) {
      return {
        ...table,
        actual_status: table.status,
        active_reservation: null
      };
    }

    return {
      ...table,
      actual_status: "reserved",
      active_reservation: {
        id: activeReservation.id,
        customer_name: activeReservation.customer_name,
        phone: activeReservation.phone,
        reservation_date: formatDateOnly(activeReservation.reservation_date),
        reservation_time: activeReservation.reservation_time,
        number_of_guests: activeReservation.number_of_guests,
        status: activeReservation.status
      }
    };
  });
}

async function getTables(req, res) {
  try {
    await ensureDefaultTables();

    const [tables] = await db.query("SELECT * FROM restaurant_tables ORDER BY id ASC");
    const [activeReservations] = await db.query(`
      SELECT id, customer_name, phone, reservation_date, reservation_time, number_of_guests, status
      FROM reservations
      WHERE status IN ('pending', 'confirmed')
        AND reservation_date >= CURDATE()
      ORDER BY reservation_date ASC, reservation_time ASC, id ASC
    `);

    res.json(buildActualTableStatus(tables, activeReservations));
  } catch (error) {
    res.status(500).json({ message: "Không thể lấy danh sách bàn.", error: error.message });
  }
}

async function createTable(req, res) {
  try {
    const { table_name, capacity, status } = req.body;
    if (!table_name || !capacity) {
      return res.status(400).json({ message: "Ten ban va suc chua la bat buoc." });
    }

    const [result] = await db.query(
      "INSERT INTO restaurant_tables (table_name, capacity, status) VALUES (?, ?, ?)",
      [table_name, capacity, status || "available"]
    );

    res.status(201).json({ message: "Da them ban.", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Khong the them ban.", error: error.message });
  }
}

async function updateTable(req, res) {
  try {
    const { table_name, capacity, status } = req.body;
    const [result] = await db.query(
      "UPDATE restaurant_tables SET table_name = ?, capacity = ?, status = ? WHERE id = ?",
      [table_name, capacity, status, req.params.id]
    );

    if (!result.affectedRows) return res.status(404).json({ message: "Khong tim thay ban." });
    res.json({ message: "Da cap nhat ban." });
  } catch (error) {
    res.status(500).json({ message: "Khong the cap nhat ban.", error: error.message });
  }
}

async function deleteTable(req, res) {
  try {
    const [result] = await db.query("DELETE FROM restaurant_tables WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Khong tim thay ban." });
    res.json({ message: "Da xoa ban." });
  } catch (error) {
    res.status(500).json({ message: "Khong the xoa ban.", error: error.message });
  }
}

module.exports = { getTables, createTable, updateTable, deleteTable };
