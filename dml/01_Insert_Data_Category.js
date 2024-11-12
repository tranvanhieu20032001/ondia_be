const mongoose = require("mongoose");
const Category = require("../models/categoryModel");

mongoose.connect("mongodb://localhost:27017/ecommerce", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.log("MongoDB connection error:", error));

const addCategories = async () => {
  const categories = [
    { name: "Điện Thoại", description: "Các loại điện thoại di động và phụ kiện" },
    { name: "Laptop", description: "Máy tính xách tay và thiết bị liên quan" },
    { name: "Âm Thanh", description: "Thiết bị âm thanh như loa, tai nghe" },
    { name: "Đồng Hồ", description: "Các loại đồng hồ thông minh và đồng hồ thời trang" },
    { name: "Smarthome", description: "Thiết bị nhà thông minh và điều khiển từ xa" },
    { name: "Phụ Kiện", description: "Phụ kiện cho điện thoại, máy tính và thiết bị khác" },
    { name: "PC", description: "Máy tính để bàn và linh kiện" },
    { name: "Tivi", description: "Các loại tivi và thiết bị kết nối tivi" },
  ];

  try {
    await Category.insertMany(categories);
    console.log("Categories added successfully.");
  } catch (error) {
    console.log("Error adding categories:", error);
  } finally {
    mongoose.connection.close();
  }
};

addCategories();
