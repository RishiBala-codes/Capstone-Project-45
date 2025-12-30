import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database';
import { validate, registerValidation, loginValidation } from '../utils/validation';
import { AppError } from '../utils/errorHandler';
import { RegisterRequest, LoginRequest, JwtPayload } from '../types';

const router = express.Router();

router.post('/register', validate(registerValidation), async (req, res, next) => {
  try {
    const { name, email, password, role, contact_info }: RegisterRequest = req.body;

    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    ) as any[];

    if (existingUsers.length > 0) {
      throw new AppError('User with this email already exists', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role, contact_info) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, role, contact_info || null]
    ) as any;

    // Generate JWT
    const jwtSecret = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production';
    const token = jwt.sign(
  { userId: result.insertId, email, role },
  jwtSecret as string, // <--- Add "as string" here
  { expiresIn: (process.env.JWT_EXPIRES_IN as any) || '7d' } // <--- Add "as any" here to prevent the other error
);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: result.insertId,
        name,
        email,
        role
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', validate(loginValidation), async (req, res, next) => {
  try {
    const { email, password }: LoginRequest = req.body;

    const [users] = await pool.execute(
      'SELECT id, name, email, password, role, contact_info FROM users WHERE email = ?',
      [email]
    ) as any[];

    if (users.length === 0) {
      throw new AppError('Invalid email or password', 401);
    }

    const user = users[0];

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new AppError('Invalid email or password', 401);
    }

    const jwtSecret = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production';
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      jwtSecret as string,
      { expiresIn: (process.env.JWT_EXPIRES_IN as any) || '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;

