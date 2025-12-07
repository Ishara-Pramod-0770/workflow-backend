import { Request } from 'express';

export interface IUser {
  _id: string;
  googleId: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITask {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  dueDate?: Date;
  category?: string;
  tags?: string[];
  subtasks?: ISubtask[];
  timeSpent?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISubtask {
  title: string;
  completed: boolean;
}

export interface IProject {
  _id: string;
  userId: string;
  name: string;
  description?: string;
  color: string;
  tasks: string[];
  progress: number;
  deadline?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategory {
  _id: string;
  userId: string;
  name: string;
  color: string;
  icon?: string;
  createdAt: Date;
}

export interface AuthRequest extends Request {
  user?: IUser;
}

export interface JwtPayload {
  userId: string;
  email: string;
}