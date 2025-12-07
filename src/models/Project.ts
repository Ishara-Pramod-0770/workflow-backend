import mongoose, { Document, Schema } from 'mongoose';

export interface IProjectDocument extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  color: string;
  tasks: mongoose.Types.ObjectId[];
  progress: number;
  deadline?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProjectDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    color: {
      type: String,
      default: '#6366f1',
    },
    tasks: [{
      type: Schema.Types.ObjectId,
      ref: 'Task',
    }],
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    deadline: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

ProjectSchema.index({ userId: 1 });

export default mongoose.model<IProjectDocument>('Project', ProjectSchema);