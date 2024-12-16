const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide product name"],
      trim: true,
      maxlength: [100, "Name cannot be more than 100 characters"],
    },
    price: {
      type: Number,
      required: [true, "Please provide price"],
      default: 0,
    },
    saleprice: {
      type: Number,
      required: false,
      default: 0,
    },
    inventory: {
      type: Number,
      required: true,
      default: 15,
    },
    sold: {
      type: Number,
      required: true,
      default: 0,
    },
    description: {
      type: String,
      required: [true, "Please provide description"],
      maxlength: [1000, "Description can not be more than 1000 characters"],
    },
    images: {
      type: [String],
      default: ["/uploads/example.jpeg"],
    },
    mainCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Please provide main category"],
    },
    flashsale: {
      type: Boolean,
      default: false,
    },
    subCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: false,
    },
    company: {
      type: String,
      required: [false, "Please provide company"],
      enum: {
        values: [
          "Xiaomi",
          "Ecovacs",
          "Tineco",
          "Xiaomi-Redmi",
          "Xiaomi - Lumias",
          "NWT-Lumias",
          "Xiaomi- Lumias",
          "Xiaomi-KingSmith",
        ],
        message: "{VALUE} is not supported",
      },
    },
    featured: {
      type: Boolean,
      default: false,
    },
    freeShipping: {
      type: Boolean,
      default: false,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    numOfReviews: {
      type: Number,
      default: 0,
    },

    discount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Discount",
      required: false,
    },

    user: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },

    variants: {
      type: [
        {
          options: [
            {
              name: { type: String, required: true },
              value: { type: String, required: true },
            },
          ],
        },
      ],
    },

    warranties: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Warranty",
        required: false,
        default: [],
      },
    ],

    colors: {
      type: [String],
      default: ["#000000"],
    },

    specifications: [
      {
        name: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

// Virtuals và hooks vẫn giữ nguyên

ProductSchema.virtual("reviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "product",
  justOne: false,
});

ProductSchema.pre("remove", async function (next) {
  await this.model("Review").deleteMany({ product: this._id });
});

module.exports = new mongoose.model("Product", ProductSchema);
