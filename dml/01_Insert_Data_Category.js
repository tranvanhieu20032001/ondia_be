const mongoose = require("mongoose");
const Category = require("../models/categoryModel");

mongoose.connect("mongodb://localhost:27017/ecommerce", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.log("MongoDB connection error:", error));

  
const clearProductsBeforeImport = async () => {
  try {
    // Xóa tất cả sản phẩm
    await Category.deleteMany({});
    console.log("Đã xóa tất cả sản phẩm.");
  } catch (error) {
    console.log("Lỗi khi xóa sản phẩm:", error);
  }
};


const addCategories = async () => {
  // Tạo các category lớn trước (nếu chưa tồn tại)
  const parentCategories = [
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
    // Thêm các category lớn vào cơ sở dữ liệu
    const insertedParentCategories = await Category.insertMany(parentCategories);
    console.log("Parent categories added successfully.");

    // Lấy các ID của category lớn vừa thêm
    const parentCategoryMap = {};
    insertedParentCategories.forEach((category) => {
      parentCategoryMap[category.name] = category._id;
    });

    // Tạo các category con và liên kết chúng với category lớn tương ứng
    const childCategories = [
      // Category con cho Điện Thoại
      { name: "Điện Thoại Thông Minh", description: "Điện thoại thông minh", parentCategory: parentCategoryMap["Điện Thoại"] },
      { name: "Điện Thoại Cổ Điển", description: "Điện thoại cổ điển và tính năng cơ bản", parentCategory: parentCategoryMap["Điện Thoại"] },
      
      // Category con cho Laptop
      { name: "Laptop Văn Phòng", description: "Laptop phục vụ văn phòng", parentCategory: parentCategoryMap["Laptop"] },
      { name: "Laptop Gaming", description: "Laptop cho chơi game", parentCategory: parentCategoryMap["Laptop"] },

      // Category con cho Âm Thanh
      { name: "Tai Nghe", description: "Tai nghe các loại", parentCategory: parentCategoryMap["Âm Thanh"] },
      { name: "Loa Bluetooth", description: "Loa di động và Bluetooth", parentCategory: parentCategoryMap["Âm Thanh"] },

      // Category con cho Đồng Hồ
      { name: "Đồng Hồ Thông Minh", description: "Đồng hồ thông minh", parentCategory: parentCategoryMap["Đồng Hồ"] },
      { name: "Đồng Hồ Thời Trang", description: "Đồng hồ thời trang", parentCategory: parentCategoryMap["Đồng Hồ"] },

      // Category con cho Smarthome
      { name: "Camera An Ninh", description: "Camera giám sát cho nhà thông minh", parentCategory: parentCategoryMap["Smarthome"] },
      { name: "Đèn Thông Minh", description: "Đèn điều khiển từ xa", parentCategory: parentCategoryMap["Smarthome"] },

      // Category con cho Phụ Kiện
      { name: "Ốp Lưng", description: "Ốp lưng điện thoại", parentCategory: parentCategoryMap["Phụ Kiện"] },
      { name: "Sạc Dự Phòng", description: "Thiết bị sạc pin dự phòng", parentCategory: parentCategoryMap["Phụ Kiện"] },

      // Category con cho PC
      { name: "Máy Tính Để Bàn", description: "Máy tính để bàn", parentCategory: parentCategoryMap["PC"] },
      { name: "Linh Kiện PC", description: "Linh kiện thay thế cho PC", parentCategory: parentCategoryMap["PC"] },

      // Category con cho Tivi
      { name: "Smart Tivi", description: "Tivi thông minh", parentCategory: parentCategoryMap["Tivi"] },
      { name: "Phụ Kiện Tivi", description: "Phụ kiện kết nối Tivi", parentCategory: parentCategoryMap["Tivi"] },
    ];

    // Thêm các category con vào cơ sở dữ liệu
    await Category.insertMany(childCategories);
    console.log("Child categories added successfully.");
  } catch (error) {
    console.log("Error adding categories:", error);
  } finally {
    mongoose.connection.close();
  }
};

clearProductsBeforeImport().then(() => {
  addCategories();
})
