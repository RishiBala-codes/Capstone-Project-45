import { body, validationResult, ValidationChain } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      next();
      return;
    }

    res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  };
};

export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['user', 'staff', 'admin']).withMessage('Role must be user, staff, or admin'),
  body('contact_info').optional().trim()
];

export const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

export const complaintValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('priority').optional().isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Priority must be Low, Medium, High, or Critical'),
  body('attachments').optional().isString()
];

export const feedbackValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('feedback_text').optional().trim()
];

export const statusUpdateValidation = [
  body('status').isIn(['Open', 'Assigned', 'In-progress', 'Resolved']).withMessage('Invalid status'),
  body('resolution_notes').optional().trim()
];

export const assignComplaintValidation = [
  body('complaintId').isInt().withMessage('Valid complaint ID is required'),
  body('staffId').isInt().withMessage('Valid staff ID is required')
];

