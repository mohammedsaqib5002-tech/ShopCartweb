
const mongoose = require("mongoose");
const Order = require("../models/orderModel");
const Product = require("../models/Product");

// Validate MongoDB ObjectId
const isValidId = (id) => {
  return typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);
};

// Create order
const createOrder = async (req, res) => {
  let session;

  try {
    const {
      products,
      shippingAddress,
      paymentMethod = "COD",
    } = req.body;

    const allowedPaymentMethods = ["COD", "UPI", "Card"];

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        message: "Please add products to your order",
      });
    }

    if (
      typeof shippingAddress !== "string" ||
      shippingAddress.trim().length < 5
    ) {
      return res.status(400).json({
        message: "Valid shipping address is required",
      });
    }

    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        message: "Invalid payment method",
      });
    }

    // Validate product IDs and quantities
    for (const item of products) {
      if (!item || !isValidId(item.product)) {
        return res.status(400).json({
          message: "Invalid or missing product ID",
        });
      }

      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return res.status(400).json({
          message: "Quantity must be a positive whole number",
        });
      }
    }

    // Prevent duplicate products
    const productIds = products.map((item) => item.product);

    if (new Set(productIds).size !== productIds.length) {
      return res.status(400).json({
        message: "Duplicate products are not allowed in an order",
      });
    }

    session = await mongoose.startSession();

    let createdOrder;

    await session.withTransaction(async () => {
      let totalAmount = 0;
      const orderProducts = [];

      for (const item of products) {
        const productData = await Product.findById(
          item.product
        ).session(session);

        if (!productData) {
          const error = new Error(
            `Product not found: ${item.product}`
          );
          error.statusCode = 404;
          throw error;
        }

        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            stock: { $gte: item.quantity },
          },
          {
            $inc: { stock: -item.quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!updatedProduct) {
          const error = new Error(
            `Insufficient stock for ${productData.name}`
          );
          error.statusCode = 400;
          throw error;
        }

        totalAmount += productData.price * item.quantity;

        orderProducts.push({
          product: productData._id,
          quantity: item.quantity,
        });
      }

      const orders = await Order.create(
        [
          {
            user: req.user.id,
            products: orderProducts,
            totalAmount,
            shippingAddress: shippingAddress.trim(),
            paymentMethod,
          },
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    return res.status(201).json({
      message: "Order placed successfully",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Create order error:", error.message);

    return res.status(error.statusCode || 500).json({
      message: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// Get logged-in user's orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id,
    })
      .populate("products.product")
      .sort({ createdAt: -1 });

    return res.status(200).json(orders);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// Shared transactional cancellation helper
const cancelOrderTransaction = async (orderId, userId = null) => {
  const session = await mongoose.startSession();

  try {
    let cancelledOrder;

    await session.withTransaction(async () => {
      const query = { _id: orderId };

      if (userId) {
        query.user = userId;
      }

      const order = await Order.findOne(query).session(session);

      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      if (order.orderStatus !== "Pending") {
        const error = new Error(
          "Only pending orders can be cancelled"
        );
        error.statusCode = 400;
        throw error;
      }

      // Restore stock inside the same transaction
      for (const item of order.products) {
        const product = await Product.findByIdAndUpdate(
          item.product,
          {
            $inc: { stock: item.quantity },
          },
          { new: true, session }
        );

        if (!product) {
          const error = new Error(
            "Cannot restore stock: product not found"
          );
          error.statusCode = 404;
          throw error;
        }
      }

      order.orderStatus = "Cancelled";
      await order.save({ session });

      cancelledOrder = order;
    });

    return cancelledOrder;
  } finally {
    await session.endSession();
  }
};

// Cancel customer's own order
const cancelOrder = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await cancelOrderTransaction(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

// Admin: Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    // Cancellation uses the transactional helper
    if (orderStatus === "Cancelled") {
      const order = await cancelOrderTransaction(req.params.id);

      return res.status(200).json({
        message: "Order status updated successfully",
        order,
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({
        message: "Cancelled orders cannot be updated",
      });
    }

    order.orderStatus = orderStatus;
    await order.save();

    return res.status(200).json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

// Admin: Get all orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("products.product")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "All orders fetched successfully",
      count: orders.length,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  cancelOrder,
  updateOrderStatus,
  getAllOrders,
};
