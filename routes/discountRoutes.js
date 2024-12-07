const express = require("express");
const router = express.Router();
const {
  createDiscount,
  getAllDiscounts,
  getSingleDiscount,
  updateDiscount,
  deleteDiscount,
} = require("../controllers/discountController");

const { authenticateUser, authorizePermissions } = require("../middleware/authentication");

router.route("/")
  .post([authenticateUser, authorizePermissions("admin")],createDiscount)
  .get(getAllDiscounts);

router.route("/:id")
  .get(getSingleDiscount)
  .patch([authenticateUser, authorizePermissions("admin")],updateDiscount)
  .delete([authenticateUser, authorizePermissions("admin")],deleteDiscount);

module.exports = router;