const Product = require("../models/productModel");
const CustomError = require("../errors");
const { StatusCodes } = require("http-status-codes");
const removeAccents = require("remove-accents");
const path = require("path");

const createProduct = async (req, res) => {
  req.body.user = req.user.userId;
  const product = await Product.create(req.body);
  res.status(StatusCodes.CREATED).json({ product });
};

const getAllProducts = async (req, res) => {
  const { page = 1, limit = 30, search = "" } = req.query;

  const pageNumber = parseInt(page);
  const pageLimit = parseInt(limit);

  const searchQuery = search
    ? {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { name: { $regex: removeAccents(search), $options: "i" } },
        ],
      }
    : {};

  if (pageNumber && pageLimit) {
    const skip = (pageNumber - 1) * pageLimit;

    try {
      const products = await Product.find(searchQuery)
        .populate("discount")
        .skip(skip)
        .limit(pageLimit);

      const totalProducts = await Product.countDocuments(searchQuery);

      res.status(StatusCodes.OK).json({
        total_products: totalProducts,
        total_pages: Math.ceil(totalProducts / pageLimit),
        current_page: pageNumber,
        products,
      });
    } catch (error) {
      console.error(error);
      res
        .status(StatusCodes.INTERNAL_SERVER_ERROR)
        .json({ message: "Server Error" });
    }
  } else {
    try {
      const products = await Product.find(searchQuery).populate("discount");

      res.status(StatusCodes.OK).json({
        total_products: products.length,
        products,
      });
    } catch (error) {
      console.error(error);
      res
        .status(StatusCodes.INTERNAL_SERVER_ERROR)
        .json({ message: "Server Error" });
    }
  }
};

const getProductsByCategory = async (req, res) => {
  const { categoryId } = req.params;
  const { page = 1, limit = 30, search = "" } = req.query;

  const searchQuery = search
    ? {
        $and: [
          {
            $or: [
              { name: { $regex: search, $options: "i" } },
              { name: { $regex: removeAccents(search), $options: "i" } },
            ],
          },
          {
            $or: [{ mainCategory: categoryId }, { subCategory: categoryId }],
          },
        ],
      }
    : {
        $or: [{ mainCategory: categoryId }, { subCategory: categoryId }],
      };

  if (!page || !limit) {
    try {
      const products = await Product.find(searchQuery).populate("discount");

      if (products.length === 0) {
        return res
          .status(StatusCodes.NOT_FOUND)
          .json({ message: "No products found in this category" });
      }

      return res.status(StatusCodes.OK).json({
        totalProducts: products.length,
        totalPages: 1,
        currentPage: 1,
        products,
      });
    } catch (error) {
      console.error(error);
      return res
        .status(StatusCodes.INTERNAL_SERVER_ERROR)
        .json({ message: "Server Error" });
    }
  }

  const pageNumber = parseInt(page, 10);
  const pageSize = parseInt(limit, 10);

  if (pageNumber < 1 || pageSize < 1) {
    return res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: "Invalid page or limit value" });
  }

  try {
    const totalProducts = await Product.countDocuments(searchQuery);
    const totalPages = Math.ceil(totalProducts / pageSize);

    const currentPage = pageNumber > totalPages ? totalPages : pageNumber;

    const products = await Product.find(searchQuery)
      .populate("discount")
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    if (products.length === 0) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ message: "No products found in this category" });
    }

    res.status(StatusCodes.OK).json({
      totalProducts,
      totalPages,
      currentPage,
      products,
    });
  } catch (error) {
    console.error(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Server Error" });
  }
};

const getSingleProduct = async (req, res) => {
  const { id: productId } = req.params;
  const product = await Product.findById(productId)
    .populate("discount")
    .populate("reviews")
    .lean();

  if (!product) {
    throw new CustomError.BadRequestError(`No product with id ${productId}`);
  }

  res.status(StatusCodes.OK).json({ product });
};

const updateProduct = async (req, res) => {
  const { id: productId } = req.params;
  const product = await Product.findByIdAndUpdate(productId, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw new CustomError.BadRequestError(`No product with id ${productId}`);
  }

  res.status(StatusCodes.OK).json({ product });
};

const deleteProduct = async (req, res) => {
  const { id: productId } = req.params;
  const product = await Product.findByIdAndDelete(productId);

  if (!product) {
    throw new CustomError.BadRequestError(`No product with id ${productId}`);
  }

  res.status(StatusCodes.OK).json({ msg: "Product successfully removed" });
};

const uploadImage = async (req, res) => {
  if (!req.files || !req.files.image) {
    throw new CustomError.BadRequestError("No image uploaded");
  }

  const productImage = req.files.image;
  if (!productImage.mimetype.startsWith("image")) {
    throw new CustomError.BadRequestError("Please upload a valid image");
  }

  if (productImage.size > 1024 * 1024) {
    throw new CustomError.BadRequestError("Image must be smaller than 1MB");
  }

  const imagePath = path.join(
    __dirname,
    "../public/uploads",
    productImage.name
  );
  await productImage.mv(imagePath);

  res.status(StatusCodes.OK).json({ image: `/uploads/${productImage.name}` });
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductsByCategory,
  getSingleProduct,
  updateProduct,
  deleteProduct,
  uploadImage,
};
