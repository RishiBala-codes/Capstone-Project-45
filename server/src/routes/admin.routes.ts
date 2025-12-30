import express from 'express';
import pool from '../config/database';
import { authenticate, authorize } from '../middleware/auth';
import { validate, assignComplaintValidation } from '../utils/validation';
import { AppError } from '../utils/errorHandler';
import { AssignComplaintRequest } from '../types';

const router = express.Router();

router.get('/staff', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const [staff] = await pool.execute(
      'SELECT id, name, email, role, contact_info, created_at FROM users WHERE role = ? OR role = ?',
      ['staff', 'admin']
    ) as any[];

    res.json(staff);
  } catch (error) {
    next(error);
  }
});

router.post('/complaints/assign', authenticate, authorize('admin'), validate(assignComplaintValidation), async (req, res, next) => {
  try {
    const { complaintId, staffId }: AssignComplaintRequest = req.body;

    // Check if complaint exists
    const [complaints] = await pool.execute(
      'SELECT * FROM complaints WHERE id = ?',
      [complaintId]
    ) as any[];

    if (complaints.length === 0) {
      throw new AppError('Complaint not found', 404);
    }

    // Check if staff exists and has staff role
    const [staff] = await pool.execute(
      'SELECT id, role FROM users WHERE id = ?',
      [staffId]
    ) as any[];

    if (staff.length === 0) {
      throw new AppError('Staff member not found', 404);
    }

    if (staff[0].role !== 'staff' && staff[0].role !== 'admin') {
      throw new AppError('User is not a staff member', 400);
    }

    await pool.execute(
      'UPDATE complaints SET staff_id = ?, status = ? WHERE id = ?',
      [staffId, 'Assigned', complaintId]
    );

    const [updated] = await pool.execute(
      `SELECT 
        c.*,
        u.name as user_name,
        u.email as user_email,
        s.name as staff_name
       FROM complaints c
       LEFT JOIN users u ON c.user_id = u.id
       LEFT JOIN users s ON c.staff_id = s.id
       WHERE c.id = ?`,
      [complaintId]
    ) as any[];

    res.json({
      message: 'Complaint assigned successfully',
      complaint: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

router.get('/analytics', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    // Total complaints
    const [totalComplaints] = await pool.execute(
      'SELECT COUNT(*) as total FROM complaints'
    ) as any[];

    // Complaints by status
    const [statusCounts] = await pool.execute(
      `SELECT status, COUNT(*) as count 
       FROM complaints 
       GROUP BY status`
    ) as any[];

    // Complaints by category
    const [categoryCounts] = await pool.execute(
      `SELECT category, COUNT(*) as count 
       FROM complaints 
       GROUP BY category 
       ORDER BY count DESC`
    ) as any[];

    // Recent complaints (last 7 days)
    const [recentComplaints] = await pool.execute(
      `SELECT COUNT(*) as count 
       FROM complaints 
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`
    ) as any[];

    // Resolved complaints (last 30 days)
    const [resolvedComplaints] = await pool.execute(
      `SELECT COUNT(*) as count 
       FROM complaints 
       WHERE status = 'Resolved' 
       AND updated_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)`
    ) as any[];

    res.json({
      totalComplaints: totalComplaints[0].total,
      statusCounts,
      categoryCounts,
      recentComplaints: recentComplaints[0].count,
      resolvedComplaints: resolvedComplaints[0].count
    });
  } catch (error) {
    next(error);
  }
});

export default router;

