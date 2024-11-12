const Order = require("../models/orderModel");  // Import Order model
const Product = require("../models/productModel");  // Import Product model
const User = require("../models/userModel");  // Import User model

// Create a new order
const createOrder = async (req, res) => {
  try {
    const { products, shippingAddress, paymentMethod } = req.body;
    
    // Find the user (you can use authentication to get the user id)
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Create the products array for the order
    const orderProducts = [];
    for (let i = 0; i < products.length; i++) {
      const product = await Product.findById(products[i].product);
      if (!product) {
        return res.status(400).json({ message: `Product with ID ${products[i].product} not found` });
      }

      orderProducts.push({
        product: product._id,
        quantity: products[i].quantity,
        price: product.price,
        variant: products[i].variant || null,
      });
    }

    // Create the order
    const order = new Order({
      user: user._id,
      products: orderProducts,
      shippingAddress,
      paymentMethod,
    });

    // Save the order
    await order.save();

    res.status(201).json({ message: "Order created successfully", order });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all orders of a user
const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate("products.product").populate("products.variant");
    
    if (orders.length === 0) {
      return res.status(404).json({ message: "No orders found" });
    }

    res.status(200).json({ orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;

    // Validate status
    const validStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    // Find the order and update status
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.orderStatus = status;
    await order.save();

    res.status(200).json({ message: "Order status updated successfully", order });
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  updateOrderStatus
};
