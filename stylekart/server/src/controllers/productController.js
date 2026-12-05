import Product from "../models/product.js";
import Category from "../models/category.js";

// Escape regex metacharacters to prevent regex injection in search queries
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Fetch active products with search, filtering, sorting, and pagination
export const getProducts = async (req, res) => {
  try {
    const { q, category, minPrice, maxPrice, size, sort } = req.query;

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 50);

    // const filter = { isActive: true };
    // if (q) filter.name = { $regex: escapeRegex(String(q)), $options: 'i' };
    // if (category) filter.categoryId = String(category);

    const activeCats = await Category.find({ isActive: true }).distinct("_id");
    const ids = category
      ? activeCats.filter((id) => String(id) === String(category))
      : activeCats;
    const filter = { isActive: true, categoryId: { $in: ids } };
    
    if (size) filter.sizes = String(size);
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const allowedSort = ["price", "-price", "name", "-createdAt"];
    const sortBy = allowedSort.includes(sort) ? sort : "-createdAt";

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate("categoryId", "title")
        .sort(sortBy)
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.json({ items, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    res.status(400).json({ message: "Invalid request" });
  }
};

// Fetch details for a single active product by ID
export const getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true,
    }).populate("categoryId", "title");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: "Invalid product id" });
  }
};

// Fetch all products including inactive ones (Admin only)
export const getAllProductsAdmin = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("categoryId", "title")
      .sort("-createdAt");
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
};

// Create a new product after validating required fields and category (Admin only)
export const createProduct = async (req, res) => {
  try {
    const {
      categoryId,
      name,
      description,
      price,
      stock,
      images,
      sizes,
      colors,
    } = req.body;

    if (!categoryId || !name || price === undefined || stock === undefined) {
      return res
        .status(400)
        .json({ message: "categoryId, name, price and stock are required" });
    }
    if (Number(price) < 0 || Number(stock) < 0) {
      return res
        .status(400)
        .json({ message: "Price and stock cannot be negative" });
    }

    const categoryExists = await Category.exists({ _id: categoryId });
    if (!categoryExists)
      return res.status(400).json({ message: "Category does not exist" });

    const product = await Product.create({
      categoryId,
      name,
      description,
      price,
      stock,
      images,
      sizes,
      colors,
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: "Invalid request" });
  }
};

// Update allowed fields of an existing product and run schema validation (Admin only)
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const fields = [
      "categoryId",
      "name",
      "description",
      "price",
      "stock",
      "images",
      "sizes",
      "colors",
      "isActive",
    ];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) product[field] = req.body[field];
    });

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: "Invalid request" });
  }
};

// Soft-delete a product by setting isActive to false (Admin only)
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deactivated" });
  } catch (error) {
    res.status(400).json({ message: "Invalid product id" });
  }
};
