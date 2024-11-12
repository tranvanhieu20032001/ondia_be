const mongoose = require("mongoose");
const Product = require("../models/productModel");
const Category = require("../models/categoryModel");

mongoose.connect("mongodb://localhost:27017/ecommerce", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.log(error));

const clearProductsBeforeImport = async () => {
  try {
    // Xóa tất cả sản phẩm
    await Product.deleteMany({});
    console.log("Đã xóa tất cả sản phẩm.");
  } catch (error) {
    console.log("Lỗi khi xóa sản phẩm:", error);
  }
};

const addProductsToCategories = async () => {
  try {
    const categories = await Category.find();

    const categoryProducts = {
      "Điện Thoại": [
        { name: "iPhone 14", price: 999, description: "Smartphone cao cấp của Apple" },
        { name: "Samsung Galaxy S21", price: 799, description: "Điện thoại Samsung với nhiều tính năng hiện đại" },
      ],
      "Laptop": [
        { name: "MacBook Pro 16", price: 2399, description: "Laptop hiệu suất cao của Apple" },
        { name: "Dell XPS 13", price: 1099, description: "Laptop mỏng nhẹ với màn hình InfinityEdge" },
      ],
      "Âm Thanh": [
        { name: "Sony WH-1000XM4", price: 350, description: "Tai nghe chống ồn cao cấp" },
        { name: "Bose SoundLink", price: 200, description: "Loa di động âm thanh chất lượng cao" },
      ],
      "Đồng Hồ": [
        { name: "Apple Watch Series 7", price: 400, description: "Đồng hồ thông minh của Apple" },
        { name: "Casio G-Shock", price: 150, description: "Đồng hồ chống sốc bền bỉ" },
      ],
      "Smarthome": [
        { name: "Google Nest Hub", price: 100, description: "Thiết bị điều khiển nhà thông minh của Google" },
        { name: "Amazon Echo Dot", price: 50, description: "Loa thông minh Alexa" },
      ],
      "Phụ Kiện": [
        { name: "Ốp lưng iPhone", price: 15, description: "Ốp bảo vệ điện thoại" },
        { name: "Cáp sạc USB-C", price: 10, description: "Cáp sạc nhanh chuẩn USB-C" },
      ],
      "PC": [
        { name: "Intel Core i9 Desktop", price: 500, description: "PC cấu hình cao cho công việc và giải trí" },
        { name: "Gaming Keyboard", price: 60, description: "Bàn phím chơi game có đèn LED" },
      ],
      "Tivi": [
        { name: "LG OLED CX 55 inch", price: 1300, description: "Tivi OLED với chất lượng hình ảnh xuất sắc" },
        { name: "Samsung QLED 65 inch", price: 1500, description: "Tivi QLED với độ phân giải cao" },
      ],
    };
    for (const category of categories) {
      const products = categoryProducts[category.name];
      for (const productData of products) {
        const product = new Product({
          ...productData,
          category: category._id, // Gán _id của danh mục hiện tại
          company: "Xiaomi", // Cập nhật giá trị công ty
          colors: ["#000000", "#FFFFFF"], // Cập nhật màu sắc mặc định
          user: "672f035df7ca4cb9b0b242b0", // Cập nhật ID người dùng (sử dụng giá trị ID hợp lệ)
          variants: [
            {
              options: [
                {
                  name: "Storage",
                  value: "128GB",
                },
                {
                  name: "Color",
                  value: "Black",
                },
              ],
              price: productData.price,
              inventory: 15, // Số lượng sản phẩm trong kho
            },
          ],
          featured: false, // Giá trị mặc định
          freeShipping: true, // Cập nhật tính năng miễn phí vận chuyển
          averageRating: 4.5, // Cập nhật đánh giá trung bình
          numOfReviews: 20, // Cập nhật số lượng đánh giá
          images: ["/uploads/example.jpeg"], // Cập nhật ảnh sản phẩm mặc định
        });
        await product.save();
      }}

    console.log("Thêm sản phẩm thành công cho tất cả các danh mục.");
  } catch (error) {
    console.log("Lỗi khi thêm sản phẩm:", error);
  } finally {
    mongoose.connection.close();
  }
};

clearProductsBeforeImport().then(() => {
  addProductsToCategories();
});
