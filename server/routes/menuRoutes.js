const express = require("express");
const {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
} = require("../controllers/menuController");
const { verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getMenuItems);
router.get("/:id", getMenuItemById);
router.post("/", verifyAdmin, createMenuItem);
router.put("/:id", verifyAdmin, updateMenuItem);
router.delete("/:id", verifyAdmin, deleteMenuItem);

module.exports = router;
