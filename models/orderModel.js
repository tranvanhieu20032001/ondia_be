const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Types.ObjectId,
      ref: "User", // Liên kết với model User
      required: true,
    },
    products: [
      {
        product: {
          type: mongoose.Types.ObjectId,
          ref: "Product", // Liên kết với model Product
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          default: 1,
          min: [1, "Quantity must be at least 1"], // Số lượng phải tối thiểu là 1
        },
        price: {
          type: Number,
          required: true,
        },
        variant: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Variant", // Nếu bạn có model Variant cho các tuỳ chọn sản phẩm
        },
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
      default: 0, // Tổng giá của đơn hàng, sẽ được tính sau khi thêm sản phẩm
    },
    shippingAddress: {
      type: String,
      required: true,
    },
    paymentMethod: {
      type: String,
      required: true,
    },
    orderStatus: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Pre-save hook to calculate totalPrice before saving order
OrderSchema.pre("save", function (next) {
  this.totalPrice = this.products.reduce((total, productItem) => {
    return total + productItem.price * productItem.quantity;
  }, 0);
  next();
});

module.exports = mongoose.model("Order", OrderSchema);
