# Setup Guide - Digital Complaint Management & Grievance Portal

This guide will help you set up both the frontend (Angular) and backend (Node.js + TypeScript + Express + MySQL) for the Complaint Management System.

## Prerequisites

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/)
- **npm** (comes with Node.js)
- **Angular CLI** (will be installed globally)

## Step 1: Database Setup

1. **Install MySQL** (if not already installed)
   - Download and install MySQL from the official website
   - Make sure MySQL service is running

2. **Create Database**
   ```sql
   CREATE DATABASE complaint_management;
   ```

3. **Run Database Initialization Script**
   - Open MySQL command line or MySQL Workbench
   - Navigate to the `server/src/config/` directory
   - Run the SQL script:
   ```bash
   mysql -u root -p complaint_management < src/config/db-init.sql
   ```
   Or copy and paste the contents of `server/src/config/db-init.sql` into your MySQL client

## Step 2: Backend Setup

1. **Navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   - Copy the example environment file:
   ```bash
   cp env.example .env
   ```
   - Edit `.env` file with your database credentials:
   ```env
   PORT=3000
   NODE_ENV=development
   
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=complaint_management
   DB_PORT=3306
   
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRES_IN=7d
   
   FRONTEND_URL=http://localhost:4200
   ```

4. **Build the TypeScript code**
   ```bash
   npm run build
   ```

5. **Start the backend server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # OR Production mode
   npm start
   ```

   The backend should now be running on `http://localhost:3000`

## Step 3: Frontend Setup

1. **Navigate to project root** (if not already there)
   ```bash
   cd ..
   ```

2. **Install Angular CLI globally** (if not already installed)
   ```bash
   npm install -g @angular/cli
   ```

3. **Install frontend dependencies**
   ```bash
   npm install
   ```

4. **Start the Angular development server**
   ```bash
   npm start
   # OR
   ng serve
   ```

   The frontend should now be running on `http://localhost:4200`

## Step 4: Verify Installation

1. **Check Backend Health**
   - Open browser and go to: `http://localhost:3000/health`
   - You should see: `{"status":"OK","message":"Server is running"}`

2. **Check Frontend**
   - Open browser and go to: `http://localhost:4200`
   - You should see the application home page

3. **Test Registration**
   - Go to `/register` route
   - Register a new user with role "user", "staff", or "admin"
   - You should be redirected to home page after successful registration

4. **Test Login**
   - Go to `/login` route
   - Login with your registered credentials
   - You should be redirected to home page

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Complaints
- `GET /api/complaints` - Get all complaints (filtered by role)
- `GET /api/complaints/:id` - Get complaint by ID
- `POST /api/complaints` - Create new complaint
- `PUT /api/complaints/:id/status` - Update complaint status

### Staff
- `GET /api/staff/:id/complaints` - Get assigned complaints

### Admin
- `GET /api/admin/staff` - Get all staff members
- `POST /api/admin/complaints/assign` - Assign complaint to staff
- `GET /api/admin/analytics` - Get analytics data

## Troubleshooting

### Backend Issues

1. **Database Connection Error**
   - Verify MySQL is running: `mysql -u root -p`
   - Check database credentials in `.env` file
   - Ensure database `complaint_management` exists

2. **Port Already in Use**
   - Change `PORT` in `.env` file
   - Or stop the process using port 3000

3. **Module Not Found Errors**
   - Run `npm install` again in the `server` directory
   - Delete `node_modules` and `package-lock.json`, then run `npm install`

### Frontend Issues

1. **CORS Errors**
   - Ensure backend is running
   - Check `FRONTEND_URL` in backend `.env` matches frontend URL
   - Verify CORS is enabled in backend

2. **API Connection Errors**
   - Verify backend is running on port 3000
   - Check browser console for errors
   - Verify API URLs in services match backend URL

3. **Build Errors**
   - Run `npm install` to ensure all dependencies are installed
   - Clear Angular cache: `rm -rf node_modules .angular`
   - Reinstall: `npm install`

## Project Structure

```
project-root/
├── server/                 # Backend (Node.js + TypeScript)
│   ├── src/
│   │   ├── config/        # Database config & SQL scripts
│   │   ├── middleware/    # Auth middleware
│   │   ├── routes/        # API routes
│   │   ├── types/         # TypeScript types
│   │   ├── utils/         # Utilities (validation, error handling)
│   │   └── index.ts       # Entry point
│   ├── package.json
│   └── tsconfig.json
├── src/                   # Frontend (Angular)
│   └── app/
│       ├── admin/         # Admin components
│       ├── complaints/    # Complaint components
│       ├── staff/         # Staff components
│       └── ...
└── package.json
```

## Default Roles

- **User**: Can register complaints, track status, and provide feedback
- **Staff**: Can view assigned complaints, update status, and add resolution notes
- **Admin**: Can assign complaints, monitor all complaints, manage users, and view analytics

## Next Steps

1. Register users with different roles
2. Create complaints as a user
3. Assign complaints as an admin
4. Update complaint status as staff
5. View analytics as admin

## Support

If you encounter any issues:
1. Check the console logs (both frontend and backend)
2. Verify all environment variables are set correctly
3. Ensure MySQL is running and accessible
4. Check that all dependencies are installed

