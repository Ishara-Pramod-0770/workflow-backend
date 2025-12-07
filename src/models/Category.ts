import mongoose, { Document, Schema } from 'mongoose';

export interface ICategoryDocument extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  color: string;
  icon?: string;
  createdAt: Date;
}

const CategorySchema = new Schema<ICategoryDocument>(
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
    color: {
      type: String,
      default: '#6366f1',
    },
    icon: {
      type: String,
      default: 'folder',
    },
  },
  {
    timestamps: true,
  }
);

CategorySchema.index({ userId: 1, name: 1 }, { unique: true });

export default mongoose.model<ICategoryDocument>('Category', CategorySchema);