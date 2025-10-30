import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'stock-tracker-secret-key';

// Generate JWT token
export const generateToken = (userId: string) => {
  return jwt.sign({ id: userId }, JWT_SECRET, {
    expiresIn: '30d'
  });
};

// Verify JWT token
export const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// Authentication middleware for API routes
export const authMiddleware = async (req: NextRequest) => {
  try {
    // Get token from header
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({ error: 'Not authorized, no token' }, { status: 401 });
    }

    // Verify token
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Not authorized, token failed' }, { status: 401 });
    }

    return decoded;
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json({ error: 'Not authorized, token failed' }, { status: 401 });
  }
};