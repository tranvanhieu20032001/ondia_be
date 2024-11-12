const express = require("express");
const router = express.Router();
const {
  authenticateUser,
  authorizePermissions,
} = require("../middleware/authentication");
const {
      createOrder,
      getUserOrders,
      updateOrderStatus
} = require("../controllers/orderController");

router.route("/")
      .get([authenticateUser, authorizePermissions("admin")], getUserOrders)
      .post(authenticateUser, createOrder);

router.route("/status")
      .get(authenticateUser, updateOrderStatus);

module.exports = router;
