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
    // Delete all products before importing new ones
    await Product.deleteMany({});
    console.log("Deleted all existing products.");
  } catch (error) {
    console.log("Error deleting products:", error);
  }
};

const addProducts = async () => {
  try {
    // Lấy danh sách các category lớn và nhỏ
    const parentCategories = await Category.find({ parentCategory: null }); // Lấy các category cha
    const childCategories = await Category.find({ parentCategory: { $ne: null } }); // Lấy các category con

    // Duyệt qua các category cha để thêm sản phẩm
    for (let parent of parentCategories) {
      const subCategories = childCategories.filter(child => child.parentCategory.toString() === parent._id.toString());

      // Thêm sản phẩm cho mỗi category cha và con
      for (let subCategory of subCategories) {
        const newProduct = new Product({
          name: `Product for ${subCategory.name}`, // Tên sản phẩm (có thể thay đổi)
          description: `Description for product in category ${subCategory.name}`,
          mainCategory: parent._id, // mainCategory là category cha
          subCategory: subCategory._id, // subCategory là category con
          company: "Xiaomi", // Có thể thêm các giá trị khác cho trường company
          featured: true,
          freeShipping: false,
          variants: [
            {
              options: [
                { name: "Color", value: "Red" },
                { name: "Storage", value: "64GB" },
              ],
              price: 1000,
              inventory: 50,
            },
          ],
          colors: ["#FF0000", "#0000FF"], // Màu sắc sản phẩm
          user: "67338729c06ad7b83afa8809", // ID người dùng (có thể lấy từ database)
        });

        // Lưu sản phẩm vào cơ sở dữ liệu
        await newProduct.save();
        console.log(`Sản phẩm ${newProduct.name} đã được thêm vào ${subCategory.name}`);
      }
    }

    console.log("All products added successfully!");
  } catch (error) {
    console.log("Error adding products:", error);
  } finally {
    mongoose.connection.close();
  }
};

// Clear previous products and add new ones
clearProductsBeforeImport().then(() => {
  addProducts();
});
