const express = require("express");
const { getStats } = require("../controllers/dashboardController");
const { verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/stats", verifyAdmin, getStats);

module.exports = router;
