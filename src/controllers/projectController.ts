import { Response } from 'express';
import Project from '../models/Project';
import Task from '../models/Task';
import { AuthRequest } from '../types';

// Get all projects for user
export const getProjects = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;

    const projects = await Project.find({ userId })
      .populate('tasks')
      .sort({ createdAt: -1 });

    res.status(200).json({ projects });
  } catch (error) {
    console.error('Get Projects Error:', error);
    res.status(500).json({ message: 'Failed to get projects' });
  }
};

// Get single project
export const getProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    const project = await Project.findOne({ _id: id, userId }).populate('tasks');

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    res.status(200).json({ project });
  } catch (error) {
    console.error('Get Project Error:', error);
    res.status(500).json({ message: 'Failed to get project' });
  }
};

// Create project
export const createProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { name, description, color, deadline } = req.body;

    if (!name) {
      res.status(400).json({ message: 'Project name is required' });
      return;
    }

    const project = await Project.create({
      userId,
      name,
      description,
      color: color || '#6366f1',
      deadline,
    });

    console.log('✅ Project created:', name);
    res.status(201).json({ message: 'Project created', project });
  } catch (error) {
    console.error('Create Project Error:', error);
    res.status(500).json({ message: 'Failed to create project' });
  }
};

// Update project
export const updateProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;
    const updates = req.body;

    const project = await Project.findOneAndUpdate(
      { _id: id, userId },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    console.log('✅ Project updated:', project.name);
    res.status(200).json({ message: 'Project updated', project });
  } catch (error) {
    console.error('Update Project Error:', error);
    res.status(500).json({ message: 'Failed to update project' });
  }
};

// Delete project
export const deleteProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    const project = await Project.findOneAndDelete({ _id: id, userId });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    console.log('✅ Project deleted:', project.name);
    res.status(200).json({ message: 'Project deleted' });
  } catch (error) {
    console.error('Delete Project Error:', error);
    res.status(500).json({ message: 'Failed to delete project' });
  }
};

// Add task to project
export const addTaskToProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;
    const { taskId } = req.body;

    const project = await Project.findOne({ _id: id, userId });
    const task = await Task.findOne({ _id: taskId, userId });

    if (!project || !task) {
      res.status(404).json({ message: 'Project or Task not found' });
      return;
    }

    if (!project.tasks.includes(taskId)) {
      project.tasks.push(taskId);
      await project.save();
    }

    // Update progress
    await updateProjectProgress(id);

    res.status(200).json({ message: 'Task added to project', project });
  } catch (error) {
    console.error('Add Task to Project Error:', error);
    res.status(500).json({ message: 'Failed to add task to project' });
  }
};

// Update project progress
const updateProjectProgress = async (projectId: string): Promise<void> => {
  const project = await Project.findById(projectId).populate('tasks');
  
  if (project && project.tasks.length > 0) {
    const tasks = project.tasks as any[];
    const completedTasks = tasks.filter(task => task.status === 'completed').length;
    project.progress = Math.round((completedTasks / tasks.length) * 100);
    await project.save();
  }
};