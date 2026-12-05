import Category from '../models/category.js';
import Product from '../models/product.js';

// Retrieve all active categories sorted alphabetically
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort('title');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
};

// Create a new category (Admin only)
export const createCategory = async (req, res) => {
  try {
    const { title, description, image } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });

    const category = await Category.create({ title, description, image });
    res.status(201).json(category);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Category already exists' });
    }
    res.status(500).json({ message: 'Something went wrong' });
  }
};

// Update an existing category by ID (Admin only)
export const updateCategory = async (req, res) => {
  try {
    const { title, description, image, isActive } = req.body;
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { title, description, image, isActive },
      { new: true, runValidators: true, omitUndefined: true }
    );
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
  } catch (error) {
    res.status(400).json({ message: 'Invalid request' });
  }
};

// Delete a category by ID if no products are linked to it (Admin only)
export const deleteCategory = async (req, res) => {
  try {
    const hasProducts = await Product.exists({ categoryId: req.params.id });
    if (hasProducts) {
      return res.status(409).json({ message: 'Category has products. Deactivate it instead' });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (error) {
    res.status(400).json({ message: 'Invalid request' });
  }
};

// Admin: hidden categories bhi
export const getAllCategoriesAdmin = async (req, res) => {
  try {
    res.json(await Category.find().sort('title'));
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
};