import mongoose, { Document, Schema } from 'mongoose';

export interface ISubtask {
  title: string;
  completed: boolean;
}

export interface ITaskDocument extends Document {
  userId: mongoose.Types.ObjectId;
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

const SubtaskSchema = new Schema<ISubtask>({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const TaskSchema = new Schema<ITaskDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    priority: {
      type: String,
      enum: ['urgent', 'high', 'medium', 'low'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'overdue'],
      default: 'pending',
    },
    dueDate: {
      type: Date,
    },
    category: {
      type: String,
    },
    tags: [{
      type: String,
    }],
    subtasks: [SubtaskSchema],
    timeSpent: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
TaskSchema.index({ userId: 1, status: 1 });
TaskSchema.index({ userId: 1, dueDate: 1 });

export default mongoose.model<ITaskDocument>('Task', TaskSchema);