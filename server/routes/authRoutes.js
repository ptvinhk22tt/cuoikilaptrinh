const express = require("express");
const { login, customerLogin, registerCustomer, getCustomers, deleteCustomer } = require("../controllers/authController");
const { verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/login", login);
router.get("/customers", verifyAdmin, getCustomers);
router.delete("/customers/:id", verifyAdmin, deleteCustomer);
router.post("/customer/login", customerLogin);
router.post("/customer/register", registerCustomer);

module.exports = router;
