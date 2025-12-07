import mongoose, { Document, Schema } from 'mongoose';

export interface IChecklistItem {
  text: string;
  completed: boolean;
}

export interface INoteDocument extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  content?: string;
  color: string;
  isPinned: boolean;
  isChecklist: boolean;
  checklistItems?: IChecklistItem[];
  createdAt: Date;
  updatedAt: Date;
}

const ChecklistItemSchema = new Schema<IChecklistItem>({
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const NoteSchema = new Schema<INoteDocument>(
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
    content: {
      type: String,
      trim: true,
    },
    color: {
      type: String,
      default: '#6366f1',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isChecklist: {
      type: Boolean,
      default: false,
    },
    checklistItems: [ChecklistItemSchema],
  },
  {
    timestamps: true,
  }
);

NoteSchema.index({ userId: 1, isPinned: -1, updatedAt: -1 });

export default mongoose.model<INoteDocument>('Note', NoteSchema);