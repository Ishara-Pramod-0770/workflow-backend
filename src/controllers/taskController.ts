import { Response } from 'express';
import Task from '../models/Task';
import { AuthRequest } from '../types';

// Get all tasks for user
export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { status, priority, category, search } = req.query;

    const filter: any = { userId };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.status(200).json({ tasks });
  } catch (error) {
    console.error('Get Tasks Error:', error);
    res.status(500).json({ message: 'Failed to get tasks' });
  }
};

// Get single task
export const getTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    const task = await Task.findOne({ _id: id, userId });

    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    res.status(200).json({ task });
  } catch (error) {
    console.error('Get Task Error:', error);
    res.status(500).json({ message: 'Failed to get task' });
  }
};

// Create task
export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { title, description, priority, status, dueDate, category, tags, subtasks } = req.body;

    if (!title) {
      res.status(400).json({ message: 'Title is required' });
      return;
    }

    const task = await Task.create({
      userId,
      title,
      description,
      priority: priority || 'medium',
      status: status || 'pending',
      dueDate,
      category,
      tags,
      subtasks,
    });

    console.log('✅ Task created:', title);
    res.status(201).json({ message: 'Task created', task });
  } catch (error) {
    console.error('Create Task Error:', error);
    res.status(500).json({ message: 'Failed to create task' });
  }
};

// Update task
export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;
    const updates = req.body;

    const task = await Task.findOneAndUpdate(
      { _id: id, userId },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    console.log('✅ Task updated:', task.title);
    res.status(200).json({ message: 'Task updated', task });
  } catch (error) {
    console.error('Update Task Error:', error);
    res.status(500).json({ message: 'Failed to update task' });
  }
};

// Delete task
export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    const task = await Task.findOneAndDelete({ _id: id, userId });

    if (!task) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }

    console.log('✅ Task deleted:', task.title);
    res.status(200).json({ message: 'Task deleted' });
  } catch (error) {
    console.error('Delete Task Error:', error);
    res.status(500).json({ message: 'Failed to delete task' });
  }
};

// Get task statistics
export const getTaskStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;

    const stats = await Task.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const formattedStats = {
      pending: 0,
      in_progress: 0,
      completed: 0,
      overdue: 0,
      total: 0,
    };

    stats.forEach((stat) => {
      formattedStats[stat._id as keyof typeof formattedStats] = stat.count;
      formattedStats.total += stat.count;
    });

    res.status(200).json({ stats: formattedStats });
  } catch (error) {
    console.error('Get Task Stats Error:', error);
    res.status(500).json({ message: 'Failed to get statistics' });
  }
};