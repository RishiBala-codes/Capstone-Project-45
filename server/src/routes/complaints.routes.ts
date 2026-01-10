import express from 'express';
import pool from '../config/database';
import { authenticate, authorize } from '../middleware/auth';
import { validate, complaintValidation, statusUpdateValidation, feedbackValidation } from '../utils/validation';
import { AppError } from '../utils/errorHandler';
import { ComplaintCreateRequest, ComplaintUpdateRequest, FeedbackRequest } from '../types';

const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    let query: string;
    let params: any[];

    if (req.user?.role === 'admin' || req.user?.role === 'staff') {
      query = `
        SELECT 
          c.*,
          u.name as user_name,
          u.email as user_email,
          s.name as staff_name
        FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        LEFT JOIN users s ON c.staff_id = s.id
        ORDER BY 
          CASE c.priority
            WHEN 'Critical' THEN 1
            WHEN 'High' THEN 2
            WHEN 'Medium' THEN 3
            WHEN 'Low' THEN 4
          END,
          c.created_at DESC
      `;
      params = [];
    } else {
      query = `
        SELECT 
          c.*,
          u.name as user_name,
          u.email as user_email,
          s.name as staff_name
        FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        LEFT JOIN users s ON c.staff_id = s.id
        WHERE c.user_id = ?
        ORDER BY 
          CASE c.priority
            WHEN 'Critical' THEN 1
            WHEN 'High' THEN 2
            WHEN 'Medium' THEN 3
            WHEN 'Low' THEN 4
          END,
          c.created_at DESC
      `;
      params = [req.user!.userId];
    }

    const [complaints] = await pool.execute(query, params) as any[];

    res.json(complaints);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const complaintId = parseInt(req.params.id);

    let query: string;
    let params: any[];

    if (req.user?.role === 'admin' || req.user?.role === 'staff') {
      query = `
        SELECT 
          c.*,
          u.name as user_name,
          u.email as user_email,
          s.name as staff_name
        FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        LEFT JOIN users s ON c.staff_id = s.id
        WHERE c.id = ?
      `;
      params = [complaintId];
    } else {
      query = `
        SELECT 
          c.*,
          u.name as user_name,
          u.email as user_email,
          s.name as staff_name
        FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        LEFT JOIN users s ON c.staff_id = s.id
        WHERE c.id = ? AND c.user_id = ?
      `;
      params = [complaintId, req.user!.userId];
    }

    const [complaints] = await pool.execute(query, params) as any[];

    if (complaints.length === 0) {
      throw new AppError('Complaint not found', 404);
    }

    res.json(complaints[0]);
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, authorize('user', 'admin'), validate(complaintValidation), async (req, res, next) => {
  try {
    const { title, description, category, priority, attachments }: ComplaintCreateRequest = req.body;
    const userId = req.user!.userId;
    const complaintPriority = priority || 'Medium';

    const [result] = await pool.execute(
      `INSERT INTO complaints (user_id, title, description, category, priority, status, attachments)
       VALUES (?, ?, ?, ?, ?, 'Open', ?)`,
      [userId, title, description, category, complaintPriority, attachments || null]
    ) as any;

    const [newComplaint] = await pool.execute(
      `SELECT 
        c.*,
        u.name as user_name,
        u.email as user_email
       FROM complaints c
       LEFT JOIN users u ON c.user_id = u.id
       WHERE c.id = ?`,
      [result.insertId]
    ) as any[];

    res.status(201).json({
      message: 'Complaint submitted successfully',
      complaint: newComplaint[0]
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/status', authenticate, authorize('staff', 'admin'), validate(statusUpdateValidation), async (req, res, next) => {
  try {
    const complaintId = parseInt(req.params.id);
    const { status, resolution_notes }: ComplaintUpdateRequest = req.body;

    // Check if complaint exists
    const [complaints] = await pool.execute(
      'SELECT * FROM complaints WHERE id = ?',
      [complaintId]
    ) as any[];

    if (complaints.length === 0) {
      throw new AppError('Complaint not found', 404);
    }

    const complaint = complaints[0];

    // Staff can only update their assigned complaints
    if (req.user?.role === 'staff' && complaint.staff_id !== req.user.userId) {
      throw new AppError('You can only update complaints assigned to you', 403);
    }

    // Validate status transition
    const validTransitions: Record<string, string[]> = {
      'Open': ['Assigned'],
      'Assigned': ['In-progress'],
      'In-progress': ['Resolved'],
      'Resolved': []
    };

    if (status && !validTransitions[complaint.status]?.includes(status)) {
      throw new AppError(`Invalid status transition from ${complaint.status} to ${status}`, 400);
    }

    // Update complaint
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (status) {
      updateFields.push('status = ?');
      updateValues.push(status);
    }

    if (resolution_notes !== undefined) {
      updateFields.push('resolution_notes = ?');
      updateValues.push(resolution_notes);
    }

    if (updateFields.length === 0) {
      throw new AppError('No fields to update', 400);
    }

    updateValues.push(complaintId);

    await pool.execute(
      `UPDATE complaints SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Fetch updated complaint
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
      message: 'Complaint updated successfully',
      complaint: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/feedback', authenticate, authorize('user', 'admin'), validate(feedbackValidation), async (req, res, next) => {
  try {
    const complaintId = parseInt(req.params.id);
    const { rating, feedback_text }: FeedbackRequest = req.body;
    const userId = req.user!.userId;

    const [complaints] = await pool.execute(
      'SELECT * FROM complaints WHERE id = ?',
      [complaintId]
    ) as any[];

    if (complaints.length === 0) {
      throw new AppError('Complaint not found', 404);
    }

    const complaint = complaints[0];

    if (complaint.user_id !== userId) {
      throw new AppError('You can only provide feedback for your own complaints', 403);
    }

    if (complaint.status !== 'Resolved') {
      throw new AppError('You can only provide feedback for resolved complaints', 400);
    }

    if (complaint.rating !== null) {
      throw new AppError('Feedback already submitted for this complaint', 400);
    }

    await pool.execute(
      'UPDATE complaints SET rating = ?, feedback_text = ? WHERE id = ?',
      [rating, feedback_text || null, complaintId]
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
      message: 'Feedback submitted successfully',
      complaint: updated[0]
    });
  } catch (error) {
    next(error);
  }
});

export default router;

