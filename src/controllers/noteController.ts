import { Response } from 'express';
import Note from '../models/Note';
import { AuthRequest } from '../types';

// Get all notes for user
export const getNotes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { search } = req.query;

    let filter: any = { userId };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const notes = await Note.find(filter).sort({ isPinned: -1, updatedAt: -1 });

    res.status(200).json({ notes });
  } catch (error) {
    console.error('Get Notes Error:', error);
    res.status(500).json({ message: 'Failed to get notes' });
  }
};

// Get single note
export const getNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    const note = await Note.findOne({ _id: id, userId });

    if (!note) {
      res.status(404).json({ message: 'Note not found' });
      return;
    }

    res.status(200).json({ note });
  } catch (error) {
    console.error('Get Note Error:', error);
    res.status(500).json({ message: 'Failed to get note' });
  }
};

// Create note
export const createNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { title, content, color, isChecklist, checklistItems } = req.body;

    if (!title) {
      res.status(400).json({ message: 'Title is required' });
      return;
    }

    const note = await Note.create({
      userId,
      title,
      content,
      color: color || '#6366f1',
      isChecklist: isChecklist || false,
      checklistItems: checklistItems || [],
    });

    console.log('✅ Note created:', title);
    res.status(201).json({ message: 'Note created', note });
  } catch (error) {
    console.error('Create Note Error:', error);
    res.status(500).json({ message: 'Failed to create note' });
  }
};

// Update note
export const updateNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;
    const updates = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: id, userId },
      { ...updates, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!note) {
      res.status(404).json({ message: 'Note not found' });
      return;
    }

    console.log('✅ Note updated:', note.title);
    res.status(200).json({ message: 'Note updated', note });
  } catch (error) {
    console.error('Update Note Error:', error);
    res.status(500).json({ message: 'Failed to update note' });
  }
};

// Delete note
export const deleteNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    const note = await Note.findOneAndDelete({ _id: id, userId });

    if (!note) {
      res.status(404).json({ message: 'Note not found' });
      return;
    }

    console.log('✅ Note deleted:', note.title);
    res.status(200).json({ message: 'Note deleted' });
  } catch (error) {
    console.error('Delete Note Error:', error);
    res.status(500).json({ message: 'Failed to delete note' });
  }
};

// Toggle pin note
export const togglePinNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    const note = await Note.findOne({ _id: id, userId });

    if (!note) {
      res.status(404).json({ message: 'Note not found' });
      return;
    }

    note.isPinned = !note.isPinned;
    await note.save();

    console.log('✅ Note pin toggled:', note.title, note.isPinned);
    res.status(200).json({ message: 'Note updated', note });
  } catch (error) {
    console.error('Toggle Pin Error:', error);
    res.status(500).json({ message: 'Failed to update note' });
  }
};

// Toggle checklist item
export const toggleChecklistItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { id, itemIndex } = req.params;

    const note = await Note.findOne({ _id: id, userId });

    if (!note) {
      res.status(404).json({ message: 'Note not found' });
      return;
    }

    if (!note.checklistItems || !note.checklistItems[Number(itemIndex)]) {
      res.status(400).json({ message: 'Checklist item not found' });
      return;
    }

    note.checklistItems[Number(itemIndex)].completed = 
      !note.checklistItems[Number(itemIndex)].completed;
    await note.save();

    res.status(200).json({ message: 'Checklist item updated', note });
  } catch (error) {
    console.error('Toggle Checklist Item Error:', error);
    res.status(500).json({ message: 'Failed to update checklist item' });
  }
};