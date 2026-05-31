const express = require("express");
const {
  getReservations,
  getCustomerReservations,
  createReservation,
  updateReservationStatus,
  deleteReservation
} = require("../controllers/reservationController");
const { verifyAdmin, verifyCustomer } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", verifyAdmin, getReservations);
router.get("/my", verifyCustomer, getCustomerReservations);
router.post("/", createReservation);
router.put("/:id/status", verifyAdmin, updateReservationStatus);
router.delete("/:id", verifyAdmin, deleteReservation);

module.exports = router;
