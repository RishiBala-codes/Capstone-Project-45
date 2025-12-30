import express from 'express';
import pool from '../config/database';
import { authenticate, authorize } from '../middleware/auth';
import { AppError } from '../utils/errorHandler';

const router = express.Router();

router.get('/:id/complaints', authenticate, authorize('staff', 'admin'), async (req, res, next) => {
  try {
    const staffId = parseInt(req.params.id);

    if (req.user?.role === 'staff' && req.user.userId !== staffId) {
      throw new AppError('You can only view your own assigned complaints', 403);
    }

    const [complaints] = await pool.execute(
      `SELECT 
        c.*,
        u.name as user_name,
        u.email as user_email
       FROM complaints c
       LEFT JOIN users u ON c.user_id = u.id
       WHERE c.staff_id = ?
       ORDER BY c.created_at DESC`,
      [staffId]
    ) as any[];

    res.json(complaints);
  } catch (error) {
    next(error);
  }
});

export default router;

