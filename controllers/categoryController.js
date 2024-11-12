// controllers/categoryController.js
const Category = require('../models/categoryModel');
const CustomError = require('../errors');
const { StatusCodes } = require('http-status-codes');

// ** ===================  CREATE CATEGORY  ===================
const createCategory = async (req, res) => {
  const { name, description } = req.body;

  // Kiểm tra xem category đã tồn tại chưa
  const categoryExists = await Category.findOne({ name });
  if (categoryExists) {
    throw new CustomError.BadRequestError('Category already exists');
  }

  // Tạo mới category
  const category = await Category.create({ name, description });
  res.status(StatusCodes.CREATED).json({ category });
};

// ** ===================  GET ALL CATEGORIES  ===================
const getAllCategories = async (req, res) => {
  const categories = await Category.find({});
  res.status(StatusCodes.OK).json({ total_categories: categories.length, categories });
};

// ** ===================  GET SINGLE CATEGORY  ===================
const getCategory = async (req, res) => {
  const { id } = req.params;

  // Tìm category theo ID
  const category = await Category.findById(id);
  if (!category) {
    throw new CustomError.NotFoundError(`No category found with id: ${id}`);
  }

  res.status(StatusCodes.OK).json({ category });
};

// ** ===================  UPDATE CATEGORY  ===================
const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  // Kiểm tra xem category có tồn tại không
  const category = await Category.findById(id);
  if (!category) {
    throw new CustomError.NotFoundError(`No category found with id: ${id}`);
  }

  // Cập nhật thông tin category
  category.name = name || category.name;
  category.description = description || category.description;

  await category.save();
  res.status(StatusCodes.OK).json({ category });
};

// ** ===================  DELETE CATEGORY  ===================
const deleteCategory = async (req, res) => {
  const { id } = req.params;

  // Kiểm tra xem category có tồn tại không
  const category = await Category.findById(id);
  if (!category) {
    throw new CustomError.NotFoundError(`No category found with id: ${id}`);
  }

  // Xóa category
  await category.remove();
  res.status(StatusCodes.OK).json({ message: `Category with id: ${id} deleted successfully` });
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategory,
  updateCategory,
  deleteCategory,
};
