import { Response } from 'express';
import Category from '../models/Category';
import { AuthRequest } from '../types';

// Get all categories for user
export const getCategories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;

    const categories = await Category.find({ userId }).sort({ name: 1 });

    res.status(200).json({ categories });
  } catch (error) {
    console.error('Get Categories Error:', error);
    res.status(500).json({ message: 'Failed to get categories' });
  }
};

// Create category
export const createCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { name, color, icon } = req.body;

    if (!name) {
      res.status(400).json({ message: 'Category name is required' });
      return;
    }

    // Check if category already exists
    const existingCategory = await Category.findOne({ userId, name });
    if (existingCategory) {
      res.status(400).json({ message: 'Category already exists' });
      return;
    }

    const category = await Category.create({
      userId,
      name,
      color: color || '#6366f1',
      icon: icon || 'folder',
    });

    console.log('✅ Category created:', name);
    res.status(201).json({ message: 'Category created', category });
  } catch (error) {
    console.error('Create Category Error:', error);
    res.status(500).json({ message: 'Failed to create category' });
  }
};

// Update category
export const updateCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;
    const { name, color, icon } = req.body;

    const category = await Category.findOneAndUpdate(
      { _id: id, userId },
      { name, color, icon },
      { new: true, runValidators: true }
    );

    if (!category) {
      res.status(404).json({ message: 'Category not found' });
      return;
    }

    console.log('✅ Category updated:', category.name);
    res.status(200).json({ message: 'Category updated', category });
  } catch (error) {
    console.error('Update Category Error:', error);
    res.status(500).json({ message: 'Failed to update category' });
  }
};

// Delete category
export const deleteCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    const category = await Category.findOneAndDelete({ _id: id, userId });

    if (!category) {
      res.status(404).json({ message: 'Category not found' });
      return;
    }

    console.log('✅ Category deleted:', category.name);
    res.status(200).json({ message: 'Category deleted' });
  } catch (error) {
    console.error('Delete Category Error:', error);
    res.status(500).json({ message: 'Failed to delete category' });
  }
};