const express = require("express");
const { getTables, createTable, updateTable, deleteTable } = require("../controllers/tableController");
const { verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getTables);
router.post("/", verifyAdmin, createTable);
router.put("/:id", verifyAdmin, updateTable);
router.delete("/:id", verifyAdmin, deleteTable);

module.exports = router;
