 # Digital Complaint Management & Grievance Portal

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Architecture](#project-architecture)
4. [Frontend (Angular) - Complete Breakdown](#frontend-angular---complete-breakdown)
5. [Backend (Node.js/Express) - Complete Breakdown](#backend-nodejsexpress---complete-breakdown)
6. [Database (MySQL) - Complete Breakdown](#database-mysql---complete-breakdown)
7. [How Everything Connects](#how-everything-connects)
8. [Setup Instructions](#setup-instructions)
9. [User Flow Examples](#user-flow-examples)

---

## 🎯 Project Overview

This is a **full-stack web application** that allows users to register complaints, track their status, and manage them based on their role. Think of it like a customer service system where:

- **Users** (residents/students/employees) can submit complaints
- **Staff** (technicians) can view assigned complaints and update their status
- **Admins** can assign complaints to staff and view analytics

### Key Features
- ✅ User registration and login with role-based access
- ✅ Complaint submission with categories and attachments
- ✅ Status tracking (Open → Assigned → In-progress → Resolved)
- ✅ Staff assignment system
- ✅ Analytics dashboard for admins
- ✅ Secure authentication using JWT tokens

---

## 🛠 Technology Stack
 
### Frontend
- **Angular 16+** - Modern web framework for building user interfaces
- **TypeScript** - Programming language (adds types to JavaScript)
- **RxJS** - For handling asynchronous operations (API calls)

### Backend
- **Node.js** - JavaScript runtime for server-side code
- **Express.js** - Web framework for building APIs
- **TypeScript** - Type-safe JavaScript
- **MySQL** - Relational database for storing data
- **JWT** - For secure authentication tokens
- **bcryptjs** - For password encryption

---

## 🏗 Project Architecture

The project is divided into **3 main parts**:

```
┌─────────────────┐      HTTP Requests      ┌─────────────────┐
│                 │ ───────────────────────> │                 │
│   FRONTEND      │                          │    BACKEND      │
│   (Angular)     │ <─────────────────────── │  (Node.js/      │
│                 │      JSON Responses      │   Express)      │
└─────────────────┘                          └─────────────────┘
                                                      │
                                                      │ SQL Queries
                                                      ▼
                                            ┌─────────────────┐
                                            │    DATABASE     │
                                            │     (MySQL)     │
                                            └─────────────────┘
```

**Simple Explanation:**
- **Frontend** = What users see and interact with (buttons, forms, pages)
- **Backend** = The brain that processes requests and talks to the database
- **Database** = The storage where all data is saved permanently

---

## 🎨 Frontend (Angular) - Complete Breakdown

### What is Angular?
Angular is a framework that helps build web applications by breaking them into reusable **components**. Each component has:
- **TypeScript file** (.ts) - The logic/behavior
- **HTML file** (.html) - The visual appearance
- **CSS file** (.css) - The styling

### Project Structure

```
src/app/
├── app.component.ts          # Main app component (root)
├── app.routes.ts             # Defines all page routes
├── app.config.ts             # App configuration
│
├── auth.service.ts           # Handles login/register API calls
├── auth.guard.ts             # Protects routes (checks if user is logged in)
├── role.guard.ts             # Protects routes (checks user role)
│
├── interceptors/
│   └── auth.interceptor.ts   # Automatically adds JWT token to all API requests
│
├── login/                    # Login page component
│   └── login.component.ts
│
├── register/                 # Registration page component
│   └── register.component.ts
│
├── home/                     # Home page component
│   └── home.component.ts
│
├── complaints/               # Complaint-related components
│   ├── complaints.service.ts        # API calls for complaints
│   ├── complaints.routes.ts        # Complaint routes
│   ├── complaint-list/              # Shows list of complaints
│   │   └── complaint-list.component.ts
│   └── complaint-details/           # Form to create/view complaint
│       └── complaint-details.component.ts
│
├── staff/                    # Staff dashboard
│   ├── staff.service.ts      # API calls for staff operations
│   └── dashboard/
│       └── dashboard.ts      # Staff dashboard component
│
├── admin/                    # Admin dashboard
│   ├── admin.service.ts      # API calls for admin operations
│   └── dashboard/
│       └── dashboard.ts      # Admin dashboard component
│
└── unauthorized/             # "Access Denied" page
    └── unauthorized.component.ts
```

### Component-by-Component Explanation

#### 1. **app.component.ts** (Root Component)
**What it does:** The main component that wraps the entire application.

**Key Functions:**
- `isLoggedIn()` - Checks if user has a token (is logged in)
- `isAdmin()` - Checks if user is an admin
- `isStaff()` - Checks if user is staff
- `logout()` - Removes token and logs out user

**Why it's important:** It controls the navigation bar and shows/hides menu items based on user role.

---

#### 2. **auth.service.ts** (Authentication Service)
**What it does:** Handles all authentication-related API calls.

**Key Functions:**
- `login(credentials)` - Sends email/password to backend, gets JWT token
- `register(userData)` - Sends registration data, gets JWT token
- `getToken()` - Retrieves stored JWT token from browser
- `getRole()` - Extracts user role from JWT token
- `logout()` - Removes token from browser

**How it works:**
```typescript
// When user logs in:
login({ email: "user@example.com", password: "123456" })
  → Sends POST request to http://localhost:3000/api/auth/login
  → Backend validates and returns JWT token
  → Token is saved in browser's localStorage
  → Token is used for all future API requests
```

---

#### 3. **auth.guard.ts** (Authentication Guard)
**What it does:** Protects routes - only allows logged-in users to access certain pages.

**How it works:**
```typescript
// Before allowing access to a page:
1. Check if token exists in localStorage
2. If YES → Allow access
3. If NO → Redirect to /login page
```

**Example:** If you try to visit `/complaints` without logging in, you'll be redirected to `/login`.

---

#### 4. **role.guard.ts** (Role Guard)
**What it does:** Protects routes based on user role (user/staff/admin).

**How it works:**
```typescript
// Before allowing access:
1. Extract role from JWT token
2. Check if role matches required role
3. If YES → Allow access
4. If NO → Redirect to /unauthorized page
```

**Example:** Only admins can access `/admin/dashboard`.

---

#### 5. **auth.interceptor.ts** (HTTP Interceptor)
**What it does:** Automatically adds JWT token to every API request.

**How it works:**
```typescript
// Before sending any API request:
1. Get token from localStorage
2. Add "Authorization: Bearer <token>" header
3. Send request to backend
```

**Why it's important:** You don't have to manually add the token to every API call - it's done automatically!

---

#### 6. **login.component.ts** (Login Page)
**What it does:** Displays login form and handles user login.

**User Flow:**
1. User enters email and password
2. Clicks "Login" button
3. Calls `authService.login()`
4. On success → Redirects to home page
5. On error → Shows error message

---

#### 7. **register.component.ts** (Registration Page)
**What it does:** Displays registration form with role selection.

**Fields:**
- Name
- Email
- Password
- Role (User/Staff/Admin)

**User Flow:**
1. User fills form and selects role
2. Clicks "Register"
3. Calls `authService.register()`
4. On success → Automatically logs in and redirects

---

#### 8. **home.component.ts** (Home Page)
**What it does:** Landing page after login, shows navigation options.

**Displays:**
- Welcome message
- Links to complaints, dashboard (based on role)

---

#### 9. **complaints.service.ts** (Complaints Service)
**What it does:** Handles all complaint-related API calls.

**Key Functions:**
- `getComplaints()` - Gets all complaints (filtered by role)
- `getComplaintById(id)` - Gets a specific complaint
- `submitComplaint(data)` - Creates a new complaint
- `updateComplaintStatus(id, status)` - Updates complaint status

**API Endpoints Used:**
- `GET /api/complaints` - Get all complaints
- `GET /api/complaints/:id` - Get one complaint
- `POST /api/complaints` - Create complaint
- `PUT /api/complaints/:id/status` - Update status

---

#### 10. **complaint-list.component.ts** (Complaint List Page)
**What it does:** Displays a table/list of all complaints.

**Features:**
- Shows complaint title, category, status
- Color-coded status (red=Open, orange=Assigned, blue=In-progress, green=Resolved)
- Click to view details

**Data Source:** Calls `complaintsService.getComplaints()`

---

#### 11. **complaint-details.component.ts** (Complaint Form/Details)
**What it does:** Form to create new complaints OR view existing complaint details.

**Two Modes:**
1. **Create Mode** (`/complaints/new`) - Empty form to submit new complaint
2. **View Mode** (`/complaints/:id`) - Shows existing complaint details

**Form Fields:**
- Title (required)
- Description (required)
- Category (required) - Plumbing, Electrical, etc.
- Attachment (optional) - File upload

**User Flow (Create):**
1. Fill form
2. Click "Submit"
3. Calls `complaintsService.submitComplaint()`
4. Shows success message
5. Form resets

---

#### 12. **staff.service.ts** (Staff Service)
**What it does:** Handles API calls for staff operations.

**Key Function:**
- `getAssignedComplaints()` - Gets complaints assigned to the logged-in staff member

**How it works:**
1. Extracts staff ID from JWT token
2. Calls `GET /api/staff/:id/complaints`
3. Returns only complaints assigned to that staff member

---

#### 13. **staff/dashboard/dashboard.ts** (Staff Dashboard)
**What it does:** Shows complaints assigned to the staff member.

**Features:**
- Table of assigned complaints
- Status dropdown to update complaint status
- "View Details" button to see full complaint
- Form to add resolution notes

**User Flow:**
1. Staff logs in
2. Navigates to `/staff/dashboard`
3. Sees all assigned complaints
4. Can update status: Assigned → In-progress → Resolved
5. Can add resolution notes

---

#### 14. **admin.service.ts** (Admin Service)
**What it does:** Handles API calls for admin operations.

**Key Functions:**
- `getStaff()` - Gets list of all staff members
- `assignComplaint(complaintId, staffId)` - Assigns complaint to staff
- `getAnalytics()` - Gets system statistics

---

#### 15. **admin/dashboard/dashboard.ts** (Admin Dashboard)
**What it does:** Admin control panel.

**Features:**
- Shows unassigned complaints (status = "Open")
- Dropdown to select staff member
- "Assign" button to assign complaint to staff
- After assignment, complaint status changes to "Assigned"

**User Flow:**
1. Admin logs in
2. Navigates to `/admin/dashboard`
3. Sees unassigned complaints
4. Selects staff member from dropdown
5. Clicks "Assign"
6. Complaint is assigned and status updates

---

#### 16. **unauthorized.component.ts** (Access Denied Page)
**What it does:** Shows "You don't have permission" message.

**When it appears:** When user tries to access a page they don't have permission for.

---

### Frontend Routes Explained

```typescript
/login              → LoginComponent (public)
/register           → RegisterComponent (public)
/                   → HomeComponent (protected by authGuard)
/complaints         → ComplaintListComponent (protected)
/complaints/new     → ComplaintDetailsComponent - Create mode (protected)
/complaints/:id     → ComplaintDetailsComponent - View mode (protected)
/staff/dashboard    → StaffDashboardComponent (protected, staff/admin only)
/admin/dashboard    → AdminDashboardComponent (protected, admin only)
/unauthorized       → UnauthorizedComponent
```

**Route Protection:**
- `authGuard` - Checks if user is logged in
- `roleGuard` - Checks if user has required role

---

## ⚙️ Backend (Node.js/Express) - Complete Breakdown

### What is the Backend?
The backend is the **server** that:
1. Receives requests from the frontend
2. Validates the data
3. Talks to the database
4. Sends responses back to the frontend

### Project Structure

```
server/src/
├── index.ts                    # Entry point - starts the server
│
├── config/
│   ├── database.ts            # MySQL connection setup
│   └── db-init.sql            # Database schema (SQL script)
│
├── middleware/
│   └── auth.ts                # Authentication & authorization middleware
│
├── routes/
│   ├── auth.routes.ts         # Login/Register endpoints
│   ├── complaints.routes.ts   # Complaint CRUD endpoints
│   ├── staff.routes.ts        # Staff-specific endpoints
│   └── admin.routes.ts        # Admin endpoints
│
├── types/
│   └── index.ts               # TypeScript type definitions
│
└── utils/
    ├── validation.ts         # Input validation rules
    └── errorHandler.ts       # Error handling middleware
```

### File-by-File Explanation

#### 1. **index.ts** (Server Entry Point)
**What it does:** Starts the Express server and sets up all routes.

**Step-by-Step:**
```typescript
1. Import Express and create app
2. Configure CORS (allows frontend to make requests)
3. Add middleware to parse JSON requests
4. Set up routes:
   - /api/auth → Authentication routes
   - /api/complaints → Complaint routes
   - /api/staff → Staff routes
   - /api/admin → Admin routes
5. Add error handler
6. Start server on port 3000
```

**Key Code:**
```typescript
app.use('/api/auth', authRoutes);        // All /api/auth/* requests go here
app.use('/api/complaints', complaintsRoutes);  // All /api/complaints/* requests go here
app.use('/api/staff', staffRoutes);      // All /api/staff/* requests go here
app.use('/api/admin', adminRoutes);      // All /api/admin/* requests go here
```

---

#### 2. **config/database.ts** (Database Connection)
**What it does:** Creates a connection pool to MySQL database.

**What is a Connection Pool?**
- Instead of creating a new connection for each request, we reuse connections
- More efficient and faster
- Maximum 10 connections at once

**How it works:**
```typescript
1. Reads database credentials from .env file
2. Creates MySQL connection pool
3. Exports pool so other files can use it
```

**Configuration:**
- Host: localhost
- User: root (or from .env)
- Password: from .env
- Database: complaint_management
- Port: 3306 (default MySQL port)

---

#### 3. **middleware/auth.ts** (Authentication Middleware)
**What it does:** Two middleware functions that protect API endpoints.

**A. `authenticate` Function:**
- **Purpose:** Checks if user has a valid JWT token
- **How it works:**
  1. Looks for "Authorization: Bearer <token>" header
  2. Extracts token
  3. Verifies token using JWT secret
  4. If valid → Adds user info to `req.user` and continues
  5. If invalid → Returns 401 error

**B. `authorize` Function:**
- **Purpose:** Checks if user has the required role
- **How it works:**
  1. Checks if `req.user` exists (user must be authenticated first)
  2. Checks if user's role is in the allowed roles list
  3. If yes → Continues
  4. If no → Returns 403 error

**Example Usage:**
```typescript
// Only authenticated users can access
router.get('/complaints', authenticate, getComplaints);

// Only admins can access
router.get('/admin/staff', authenticate, authorize('admin'), getStaff);
```

---

#### 4. **routes/auth.routes.ts** (Authentication Routes)
**What it does:** Handles user registration and login.

**A. POST /api/auth/register**
- **Purpose:** Register a new user
- **Request Body:**
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "user",
    "contact_info": "123-456-7890"
  }
  ```
- **Process:**
  1. Validate input (name, email, password, role)
  2. Check if email already exists
  3. Hash password using bcrypt
  4. Insert user into database
  5. Generate JWT token
  6. Return token and user info

- **Response:**
  ```json
  {
    "message": "User registered successfully",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
  ```

**B. POST /api/auth/login**
- **Purpose:** Login existing user
- **Request Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Process:**
  1. Validate input
  2. Find user by email in database
  3. Compare password with hashed password
  4. If match → Generate JWT token
  5. If no match → Return 401 error

- **Response:** Same as register (token + user info)

---

#### 5. **routes/complaints.routes.ts** (Complaint Routes)
**What it does:** Handles all complaint operations.

**A. GET /api/complaints**
- **Purpose:** Get all complaints
- **Access:** Authenticated users
- **Logic:**
  - If user is admin/staff → Returns ALL complaints
  - If user is regular user → Returns only THEIR complaints
- **Response:** Array of complaint objects

**B. GET /api/complaints/:id**
- **Purpose:** Get one specific complaint
- **Access:** Authenticated users
- **Logic:**
  - Admin/staff can view any complaint
  - Regular users can only view their own complaints
- **Response:** Single complaint object

**C. POST /api/complaints**
- **Purpose:** Create a new complaint
- **Access:** Users and Admins only (Staff cannot create)
- **Request Body:**
  ```json
  {
    "title": "Leaky Faucet",
    "description": "The kitchen faucet is dripping",
    "category": "Plumbing",
    "attachments": "path/to/file.pdf"
  }
  ```
- **Process:**
  1. Validate input
  2. Get user ID from JWT token
  3. Insert complaint into database (status = "Open")
  4. Return created complaint

**D. PUT /api/complaints/:id/status**
- **Purpose:** Update complaint status
- **Access:** Staff and Admins only
- **Request Body:**
  ```json
  {
    "status": "In-progress",
    "resolution_notes": "Fixed the issue"
  }
  ```
- **Process:**
  1. Validate status transition (Open → Assigned → In-progress → Resolved)
  2. Check if staff can update (staff can only update their assigned complaints)
  3. Update complaint in database
  4. Return updated complaint

**Status Transition Rules:**
- Open → Assigned (only when admin assigns)
- Assigned → In-progress
- In-progress → Resolved
- Cannot skip steps or go backwards

---

#### 6. **routes/staff.routes.ts** (Staff Routes)
**What it does:** Staff-specific endpoints.

**GET /api/staff/:id/complaints**
- **Purpose:** Get complaints assigned to a staff member
- **Access:** Staff and Admins
- **Logic:**
  - Staff can only view their own assigned complaints
  - Admins can view any staff member's complaints
- **Response:** Array of assigned complaints

---

#### 7. **routes/admin.routes.ts** (Admin Routes)
**What it does:** Admin-only endpoints.

**A. GET /api/admin/staff**
- **Purpose:** Get list of all staff members and admins
- **Access:** Admins only
- **Response:** Array of staff/admin users

**B. POST /api/admin/complaints/assign**
- **Purpose:** Assign a complaint to a staff member
- **Access:** Admins only
- **Request Body:**
  ```json
  {
    "complaintId": 1,
    "staffId": 2
  }
  ```
- **Process:**
  1. Check if complaint exists
  2. Check if staff member exists and has staff/admin role
  3. Update complaint: set staff_id and status = "Assigned"
  4. Return updated complaint

**C. GET /api/admin/analytics**
- **Purpose:** Get system statistics
- **Access:** Admins only
- **Response:**
  ```json
  {
    "totalComplaints": 50,
    "statusCounts": [
      { "status": "Open", "count": 10 },
      { "status": "Assigned", "count": 15 },
      { "status": "In-progress", "count": 20 },
      { "status": "Resolved", "count": 5 }
    ],
    "categoryCounts": [
      { "category": "Plumbing", "count": 20 },
      { "category": "Electrical", "count": 15 }
    ],
    "recentComplaints": 12,
    "resolvedComplaints": 5
  }
  ```

---

#### 8. **utils/validation.ts** (Input Validation)
**What it does:** Defines validation rules for all endpoints.

**Why it's important:** Prevents invalid data from entering the database.

**Validation Rules:**
- **Register:** Name required, valid email, password min 6 chars, role must be user/staff/admin
- **Login:** Valid email, password required
- **Complaint:** Title, description, category required
- **Status Update:** Status must be valid enum value
- **Assign Complaint:** Both IDs must be integers

**How it works:**
```typescript
// Before processing request:
1. Run validation rules
2. If validation fails → Return 400 error with details
3. If validation passes → Continue to route handler
```

---

#### 9. **utils/errorHandler.ts** (Error Handling)
**What it does:** Catches and handles all errors gracefully.

**Two Types of Errors:**

**A. AppError (Expected Errors):**
- User already exists (409)
- Invalid credentials (401)
- Not found (404)
- Validation errors (400)

**B. Unexpected Errors:**
- Database connection errors
- Server crashes
- Returns generic 500 error (doesn't expose sensitive info)

**How it works:**
```typescript
// If error occurs:
1. Check if it's an AppError
2. If yes → Return appropriate status code and message
3. If no → Log error and return generic 500 error
4. In development mode, include error stack trace
```

---

## 🗄️ Database (MySQL) - Complete Breakdown

### What is the Database?
The database is where **all data is permanently stored**. Think of it as a digital filing cabinet.

### Database Schema

We have **2 main tables**:

#### 1. **users** Table
Stores all user information.

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| `id` | INT | Unique identifier | Primary Key, Auto Increment |
| `name` | VARCHAR(255) | User's full name | Required (NOT NULL) |
| `email` | VARCHAR(255) | User's email address | Required, Unique |
| `password` | VARCHAR(255) | Hashed password | Required |
| `role` | ENUM | User role | 'user', 'staff', or 'admin' |
| `contact_info` | VARCHAR(255) | Phone number, etc. | Optional |
| `created_at` | TIMESTAMP | Account creation date | Auto-set |

**Indexes:**
- `idx_email` - Fast email lookups (for login)
- `idx_role` - Fast role filtering

**Example Data:**
```
id | name      | email              | password (hashed) | role  | contact_info
1  | John Doe  | john@example.com   | $2a$10$...        | user  | 123-456-7890
2  | Jane Smith| jane@example.com   | $2a$10$...        | staff | 987-654-3210
3  | Admin User| admin@example.com  | $2a$10$...        | admin | NULL
```

---

#### 2. **complaints** Table
Stores all complaint information.

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| `id` | INT | Unique identifier | Primary Key, Auto Increment |
| `user_id` | INT | Who created the complaint | Foreign Key → users.id |
| `staff_id` | INT | Who is assigned to fix it | Foreign Key → users.id, Nullable |
| `title` | VARCHAR(255) | Complaint title | Required |
| `description` | TEXT | Detailed description | Required |
| `category` | VARCHAR(100) | Complaint category | Required |
| `status` | ENUM | Current status | 'Open', 'Assigned', 'In-progress', 'Resolved' |
| `attachments` | VARCHAR(500) | File path/URL | Optional |
| `resolution_notes` | TEXT | Staff's resolution notes | Optional |
| `created_at` | TIMESTAMP | When complaint was created | Auto-set |
| `updated_at` | TIMESTAMP | Last update time | Auto-updated |

**Foreign Keys:**
- `user_id` → `users.id` (CASCADE delete - if user deleted, complaints deleted)
- `staff_id` → `users.id` (SET NULL - if staff deleted, assignment removed)

**Indexes:**
- `idx_user_id` - Fast lookup of user's complaints
- `idx_staff_id` - Fast lookup of staff's assigned complaints
- `idx_status` - Fast filtering by status
- `idx_category` - Fast filtering by category

**Example Data:**
```
id | user_id | staff_id | title         | category   | status      | created_at
1  | 1       | 2       | Leaky Faucet  | Plumbing   | In-progress | 2024-01-15
2  | 1       | NULL    | Broken Light  | Electrical | Open        | 2024-01-16
3  | 2       | 2       | No Hot Water  | Plumbing   | Resolved    | 2024-01-14
```

---

### Database Relationships

```
users (1) ────────< (many) complaints
  │                      │
  │                      │
  └──────────────────────┘
   (staff_id references users.id)
```

**Explanation:**
- One user can create **many** complaints (1-to-many)
- One staff member can be assigned to **many** complaints (1-to-many)
- Each complaint belongs to **one** user (many-to-1)
- Each complaint can be assigned to **one** staff member (many-to-1, optional)

---

## 🔗 How Everything Connects

### Complete User Flow Example: Creating a Complaint

#### Step 1: User Opens Browser
- User navigates to `http://localhost:4200`
- Angular app loads

#### Step 2: User Logs In
```
Frontend (login.component.ts)
  ↓ User enters email/password
  ↓ Calls authService.login()
  ↓ HTTP POST request
Backend (routes/auth.routes.ts - POST /api/auth/login)
  ↓ Validates credentials
  ↓ Queries database: SELECT * FROM users WHERE email = ?
  ↓ Compares password with bcrypt
  ↓ Generates JWT token
  ↓ Returns token + user info
Frontend
  ↓ Saves token in localStorage
  ↓ Redirects to home page
```

#### Step 3: User Navigates to Complaints
```
Frontend (app.routes.ts)
  ↓ User clicks "Complaints" link
  ↓ Route: /complaints
  ↓ authGuard checks: Is token in localStorage? YES
  ↓ Loads ComplaintListComponent
  ↓ Calls complaintsService.getComplaints()
  ↓ HTTP GET request with Authorization header
Backend (routes/complaints.routes.ts - GET /api/complaints)
  ↓ auth middleware checks token
  ↓ Extracts user info from token
  ↓ Queries database:
     - If admin/staff: SELECT * FROM complaints
     - If user: SELECT * FROM complaints WHERE user_id = ?
  ↓ Returns JSON array
Frontend
  ↓ Displays complaints in table
```

#### Step 4: User Creates New Complaint
```
Frontend (complaint-details.component.ts)
  ↓ User fills form (title, description, category)
  ↓ Clicks "Submit"
  ↓ Calls complaintsService.submitComplaint()
  ↓ HTTP POST request with Authorization header
Backend (routes/complaints.routes.ts - POST /api/complaints)
  ↓ auth middleware checks token
  ↓ authorize('user', 'admin') checks role
  ↓ validation middleware validates input
  ↓ Extracts user_id from token
  ↓ INSERT INTO complaints (user_id, title, description, category, status)
     VALUES (?, ?, ?, ?, 'Open')
  ↓ Returns created complaint
Frontend
  ↓ Shows success message
  ↓ Resets form
```

#### Step 5: Admin Assigns Complaint to Staff
```
Frontend (admin/dashboard/dashboard.ts)
  ↓ Admin selects complaint and staff member
  ↓ Calls adminService.assignComplaint(complaintId, staffId)
  ↓ HTTP POST request
Backend (routes/admin.routes.ts - POST /api/admin/complaints/assign)
  ↓ auth middleware checks token
  ↓ authorize('admin') checks role
  ↓ Validates complaintId and staffId
  ↓ UPDATE complaints SET staff_id = ?, status = 'Assigned' WHERE id = ?
  ↓ Returns updated complaint
Frontend
  ↓ Refreshes complaint list
  ↓ Status now shows "Assigned"
```

#### Step 6: Staff Updates Complaint Status
```
Frontend (staff/dashboard/dashboard.ts)
  ↓ Staff selects complaint
  ↓ Changes status to "In-progress"
  ↓ Calls complaintsService.updateComplaintStatus()
  ↓ HTTP PUT request
Backend (routes/complaints.routes.ts - PUT /api/complaints/:id/status)
  ↓ auth middleware checks token
  ↓ authorize('staff', 'admin') checks role
  ↓ Validates status transition
  ↓ Checks if staff can update (must be assigned to them)
  ↓ UPDATE complaints SET status = ?, resolution_notes = ? WHERE id = ?
  ↓ Returns updated complaint
Frontend
  ↓ Updates display
  ↓ Status now shows "In-progress"
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+) installed
- MySQL (v8.0+) installed and running
- npm (comes with Node.js)

### Step 1: Database Setup

1. **Open MySQL Command Line or MySQL Workbench**

2. **Create Database:**
   ```sql
   CREATE DATABASE complaint_management;
   ```

3. **Run SQL Script:**
   - Open `server/src/config/db-init.sql`
   - Copy and paste into MySQL client
   - Execute

   OR use command line:
   ```bash
   mysql -u root -p complaint_management < server/src/config/db-init.sql
   ```

### Step 2: Backend Setup

1. **Navigate to server folder:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   - Copy `env.example` to `.env`
   - Edit with your database credentials:
     ```env
     PORT=3000
     NODE_ENV=development
     
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_mysql_password
     DB_NAME=complaint_management
     DB_PORT=3306
     
     JWT_SECRET=your_super_secret_jwt_key_change_this
     JWT_EXPIRES_IN=7d
     
     FRONTEND_URL=http://localhost:4200
     ```

4. **Build TypeScript:**
   ```bash
   npm run build
   ```

5. **Start server:**
   ```bash
   npm run dev
   ```
   
   You should see: `Server is running on port 3000`

### Step 3: Frontend Setup

1. **Navigate to project root:**
   ```bash
   cd ..
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start Angular dev server:**
   ```bash
   npm start
   ```
   
   You should see: `Application is running on http://localhost:4200`

### Step 4: Verify Installation

1. **Check Backend:**
   - Open browser: `http://localhost:3000/health`
   - Should see: `{"status":"OK","message":"Server is running"}`

2. **Check Frontend:**
   - Open browser: `http://localhost:4200`
   - Should see login/register page

3. **Test Registration:**
   - Go to `/register`
   - Fill form and register
   - Should redirect to home page

---

## 📖 User Flow Examples

### Example 1: Regular User Flow

1. **Register:**
   - Go to `/register`
   - Enter: Name, Email, Password
   - Select Role: "User"
   - Click "Register"
   - Automatically logged in

2. **Create Complaint:**
   - Go to `/complaints/new`
   - Fill: Title, Description, Category
   - Click "Submit"
   - Complaint created with status "Open"

3. **View Complaints:**
   - Go to `/complaints`
   - See list of your complaints
   - See status updates (when staff updates)

---

### Example 2: Staff Flow

1. **Login:**
   - Go to `/login`
   - Enter staff credentials
   - Logged in

2. **View Assigned Complaints:**
   - Go to `/staff/dashboard`
   - See complaints assigned to you

3. **Update Status:**
   - Select a complaint
   - Change status: Assigned → In-progress
   - Add resolution notes
   - Click "Update"
   - Status updated in database

---

### Example 3: Admin Flow

1. **Login:**
   - Go to `/login`
   - Enter admin credentials
   - Logged in

2. **View All Complaints:**
   - Go to `/complaints`
   - See ALL complaints (not just your own)

3. **Assign Complaint:**
   - Go to `/admin/dashboard`
   - See unassigned complaints (status = "Open")
   - Select staff member from dropdown
   - Click "Assign"
   - Complaint status changes to "Assigned"

4. **View Analytics:**
   - Call `adminService.getAnalytics()`
   - See system statistics

---

## 🔐 Security Features

1. **Password Hashing:**
   - Passwords are never stored in plain text
   - Uses bcrypt with 10 rounds
   - Even admins can't see passwords

2. **JWT Tokens:**
   - Secure way to authenticate users
   - Contains user ID, email, and role
   - Expires after 7 days
   - Signed with secret key

3. **Role-Based Access:**
   - Frontend guards prevent unauthorized access
   - Backend middleware double-checks permissions
   - Users can only access their own data

4. **Input Validation:**
   - All inputs are validated before processing
   - Prevents SQL injection
   - Prevents invalid data

5. **Error Handling:**
   - Errors don't expose sensitive information
   - Proper HTTP status codes
   - User-friendly error messages

---

## 📊 Key Concepts Explained Simply

### What is JWT (JSON Web Token)?
Think of it like a **temporary ID card**:
- When you log in, the server gives you a token
- This token proves who you are
- You show this token with every request
- The server checks the token to know you're logged in
- No need to send username/password every time

### What is Middleware?
Think of it like a **security checkpoint**:
- Before your request reaches the actual handler
- Middleware checks: "Is this person allowed?"
- If yes → Let them through
- If no → Block them

### What is a Service (Frontend)?
Think of it like a **messenger**:
- Components don't talk directly to the backend
- Services handle all API calls
- Components just call service methods
- Services return data to components

### What is a Route?
Think of it like a **street address**:
- `/login` = Login page
- `/complaints` = Complaints list page
- `/admin/dashboard` = Admin dashboard
- Each URL leads to a specific component

### What is a Foreign Key?
Think of it like a **reference**:
- `complaints.user_id` references `users.id`
- This creates a link between tables
- Ensures data integrity
- If user is deleted, their complaints are deleted too (CASCADE)

---

## 🎓 Summary

### Frontend (Angular)
- **Components** = Pages/UI elements
- **Services** = API communication
- **Guards** = Route protection
- **Interceptors** = Automatic token injection

### Backend (Node.js/Express)
- **Routes** = API endpoints
- **Middleware** = Security checks
- **Validation** = Input checking
- **Error Handler** = Error management

### Database (MySQL)
- **Tables** = Data storage
- **Foreign Keys** = Relationships
- **Indexes** = Fast lookups
- **ENUMs** = Restricted values

### The Flow
1. User interacts with **Frontend**
2. Frontend sends **HTTP Request** to **Backend**
3. Backend validates and queries **Database**
4. Database returns **Data**
5. Backend sends **JSON Response** to **Frontend**
6. Frontend displays **Data** to user

---

## 📚 Additional Resources

- **Angular Documentation:** https://angular.dev
- **Express.js Documentation:** https://expressjs.com
- **MySQL Documentation:** https://dev.mysql.com/doc/
- **JWT Introduction:** https://jwt.io/introduction

---

## 🎯 Quick Reference

### Frontend API URLs
- Login: `POST http://localhost:3000/api/auth/login`
- Register: `POST http://localhost:3000/api/auth/register`
- Get Complaints: `GET http://localhost:3000/api/complaints`
- Create Complaint: `POST http://localhost:3000/api/complaints`
- Update Status: `PUT http://localhost:3000/api/complaints/:id/status`

### Database Tables
- `users` - All user accounts
- `complaints` - All complaints

### User Roles
- `user` - Can create and view own complaints
- `staff` - Can view assigned complaints and update status
- `admin` - Can do everything + assign complaints + view analytics

---

**Good luck with your presentation! 🎉**

If you have any questions about any part of the project, refer back to the detailed explanations above. Each component, route, and database table is explained in simple terms.
