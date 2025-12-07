import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import User from '../models/User';
import { AuthRequest } from '../types';

// Generate JWT Token
const generateToken = (userId: string, email: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not defined');
  
  const options: SignOptions = {
    expiresIn: '7d',
  };

  return jwt.sign({ userId, email }, secret, options);
};

// Google Sign In
export const googleSignIn = async (req: Request, res: Response): Promise<void> => {
  try {
    const { googleId, email, displayName, photoUrl } = req.body;

    if (!googleId || !email || !displayName) {
      res.status(400).json({ message: 'Missing required fields' });
      return;
    }

    // Find or create user
    let user = await User.findOne({ googleId });

    if (!user) {
      user = await User.create({
        googleId,
        email,
        displayName,
        photoUrl,
      });
      console.log('✅ New user created:', email);
    } else {
      // Update user info
      user.displayName = displayName;
      user.photoUrl = photoUrl;
      await user.save();
      console.log('✅ User logged in:', email);
    }

    const token = generateToken(user._id.toString(), user.email);

    res.status(200).json({
      message: 'Authentication successful',
      user: {
        id: user._id,
        googleId: user.googleId,
        email: user.email,
        displayName: user.displayName,
        photoUrl: user.photoUrl,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      token,
    });
  } catch (error) {
    console.error('Google Sign In Error:', error);
    res.status(500).json({ message: 'Authentication failed' });
  }
};

// Get Current User
export const getCurrentUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authenticated' });
      return;
    }

    res.status(200).json({ user: req.user });
  } catch (error) {
    console.error('Get Current User Error:', error);
    res.status(500).json({ message: 'Failed to get user' });
  }
};

// Sign Out (optional - mainly for logging)
export const signOut = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    console.log('✅ User signed out:', req.user?.email);
    res.status(200).json({ message: 'Signed out successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Sign out failed' });
  }
};