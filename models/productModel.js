const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide product name"],
      trim: true,
      maxlength: [100, "Name cannot be more than 100 characters"],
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
          price: {
            type: Number,
            required: true,
            default: 0,
          },
          inventory: {
            type: Number,
            required: true,
            default: 15,
          },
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
  },
  { timestamps: true }
);

// If I want to search single product, in tha product I also want to have all reviews associated with that product.
ProductSchema.virtual("reviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "product",
  justOne: false,
  // match: {rating: 5} // Get the reviews whose rating is only 5.
});

ProductSchema.pre("remove", async function (next) {
  // Go to 'Reveiw; and delete all the review that are associated with this particular product
  await this.model("Review").deleteMany({ product: this._id });
});

module.exports = new mongoose.model("Product", ProductSchema);
