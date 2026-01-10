export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  role: 'user' | 'staff' | 'admin';
  contact_info?: string;
  created_at: Date;
}

export interface Complaint {
  id: number;
  user_id: number;
  staff_id: number | null;
  title: string;
  description: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'Assigned' | 'In-progress' | 'Resolved';
  attachments: string | null;
  resolution_notes: string | null;
  rating: number | null;
  feedback_text: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'staff' | 'admin';
  contact_info?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface JwtPayload {
  userId: number;
  email: string;
  role: 'user' | 'staff' | 'admin';
}

export interface ComplaintCreateRequest {
  title: string;
  description: string;
  category: string;
  priority?: 'Low' | 'Medium' | 'High' | 'Critical';
  attachments?: string;
}

export interface ComplaintUpdateRequest {
  status?: 'Open' | 'Assigned' | 'In-progress' | 'Resolved';
  resolution_notes?: string;
}

export interface FeedbackRequest {
  rating: number;
  feedback_text: string;
}

export interface AssignComplaintRequest {
  complaintId: number;
  staffId: number;
}

