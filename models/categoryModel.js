const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide category name"],
      unique: true,
    },
    description: {
      type: String,
      required: [false, "Please provide category description"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", CategorySchema);