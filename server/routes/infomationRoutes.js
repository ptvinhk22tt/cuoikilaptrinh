const express = require("express");
const {
  getInfomation,
  getCustomerById,
  getMyInfomation,
  updateMyInfomation
} = require("../controllers/infomationController");
const { verifyAdmin, verifyCustomer } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", verifyAdmin, getInfomation);
router.get("/me", verifyCustomer, getMyInfomation);
router.put("/me", verifyCustomer, updateMyInfomation);
router.get("/:id", verifyAdmin, getCustomerById);

module.exports = router;
