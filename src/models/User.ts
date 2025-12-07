import mongoose, { Document, Schema } from 'mongoose';

export interface IUserDocument extends Document {
  googleId: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    googleId: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    displayName: {
      type: String,
      required: true,
    },
    photoUrl: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IUserDocument>('User', UserSchema);