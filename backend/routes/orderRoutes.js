
const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
} = require("../controllers/orderController");

const {
  protect,
  admin,
} = require("../middleware/authMiddleware");

// Create a new order
router.post("/", protect, createOrder);

// Get logged-in user's orders
router.get("/my-orders", protect, getMyOrders);

// Cancel an order
router.put("/:id/cancel", protect, cancelOrder);

// Admin: Update order status
router.put("/:id/status", protect, admin, updateOrderStatus);

router.get("/all", protect, admin, getAllOrders);

module.exports = router;
