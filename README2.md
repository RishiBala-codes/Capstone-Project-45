# New Features Implementation Guide

## 🎯 Overview

This document explains the **two new features** that have been added to the Complaint Management System:

1. **Complaint Priority System** - Allows users to set priority levels (Low, Medium, High, Critical)
2. **Feedback & Rating System** - Allows users to rate and provide feedback after complaint resolution

---

## 📋 Table of Contents

1. [Database Changes Required](#database-changes-required)
2. [Backend Changes](#backend-changes)
3. [Frontend Changes](#frontend-changes)
4. [How to Apply These Changes](#how-to-apply-these-changes)
5. [Testing the New Features](#testing-the-new-features)

---

## 🗄️ Database Changes Required

### Step 1: Run the Migration Script

**IMPORTANT:** You must run the database migration script to add the new columns.

#### Option A: Using MySQL Command Line

1. Open your terminal/command prompt
2. Navigate to the project directory
3. Run this command:

```bash
mysql -u root -p complaint_management < server/src/config/db-migration-priority-feedback.sql
```

You will be prompted for your MySQL password.

#### Option B: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your database
3. Open the file: `server/src/config/db-migration-priority-feedback.sql`
4. Execute the entire script (click the lightning bolt icon or press Ctrl+Enter)

#### Option C: Manual Execution

Copy and paste this SQL into your MySQL client:

```sql
USE complaint_management;

-- Add priority column to complaints table
ALTER TABLE complaints 
ADD COLUMN priority ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL DEFAULT 'Medium' 
AFTER category;

-- Add index for priority for faster filtering
ALTER TABLE complaints 
ADD INDEX idx_priority (priority);

-- Add feedback columns to complaints table
ALTER TABLE complaints 
ADD COLUMN rating INT NULL 
AFTER resolution_notes,
ADD COLUMN feedback_text TEXT NULL 
AFTER rating;

-- Add constraint to ensure rating is between 1 and 5
ALTER TABLE complaints 
ADD CONSTRAINT chk_rating CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5));

-- Update existing complaints to have default priority
UPDATE complaints SET priority = 'Medium' WHERE priority IS NULL;
```

### What This Migration Does:

1. **Adds `priority` column:**
   - Type: ENUM('Low', 'Medium', 'High', 'Critical')
   - Default: 'Medium'
   - Position: After `category` column
   - Adds index for faster queries

2. **Adds `rating` column:**
   - Type: INT (nullable)
   - Constraint: Must be between 1 and 5 (if not null)
   - Position: After `resolution_notes`

3. **Adds `feedback_text` column:**
   - Type: TEXT (nullable)
   - Position: After `rating`

4. **Updates existing data:**
   - Sets all existing complaints to 'Medium' priority

### Verify the Migration:

Run this query to verify the changes:

```sql
DESCRIBE complaints;
```

You should see:
- `priority` column with ENUM type
- `rating` column with INT type
- `feedback_text` column with TEXT type

---

## ⚙️ Backend Changes

### Files Modified:

1. **`server/src/types/index.ts`**
   - Added `priority` field to `Complaint` interface
   - Added `priority` to `ComplaintCreateRequest` interface
   - Added `FeedbackRequest` interface

2. **`server/src/utils/validation.ts`**
   - Added priority validation to `complaintValidation`
   - Added new `feedbackValidation` for feedback submission

3. **`server/src/routes/complaints.routes.ts`**
   - Updated GET `/api/complaints` to sort by priority (Critical first)
   - Updated POST `/api/complaints` to accept and save priority
   - Added POST `/api/complaints/:id/feedback` endpoint for feedback submission

4. **`server/src/routes/admin.routes.ts`**
   - Updated GET `/api/admin/analytics` to include:
     - Priority counts
     - Staff ratings (average rating per staff member)
     - Poorly rated complaints (rating ≤ 2)

### New API Endpoints:

#### 1. Submit Feedback
**POST** `/api/complaints/:id/feedback`

**Request Body:**
```json
{
  "rating": 5,
  "feedback_text": "Great service! Very satisfied."
}
```

**Requirements:**
- User must own the complaint
- Complaint must be resolved (status = 'Resolved')
- Rating must be between 1-5
- Feedback can only be submitted once per complaint

**Response:**
```json
{
  "message": "Feedback submitted successfully",
  "complaint": { ... }
}
```

#### 2. Updated Analytics Endpoint
**GET** `/api/admin/analytics`

**New Response Fields:**
```json
{
  "priorityCounts": [
    { "priority": "Critical", "count": 5 },
    { "priority": "High", "count": 10 },
    ...
  ],
  "staffRatings": [
    {
      "id": 2,
      "name": "Jane Smith",
      "total_resolved": 15,
      "avg_rating": 4.5,
      "low_ratings": 2
    },
    ...
  ],
  "poorlyRatedComplaints": [
    {
      "id": 10,
      "title": "Broken AC",
      "rating": 1,
      "feedback_text": "Very poor service",
      "staff_name": "John Doe"
    },
    ...
  ]
}
```

---

## 🎨 Frontend Changes

### Files Modified/Created:

1. **`src/app/complaints/complaints.service.ts`**
   - Added `submitFeedback()` method

2. **`src/app/complaints/complaint-details/complaint-details.component.ts`**
   - Added priority field to form
   - Added view mode to display complaint details
   - Added feedback component integration

3. **`src/app/complaints/complaint-details/complaint-details.component.html`**
   - Added priority dropdown in form
   - Added complaint details view
   - Added feedback component for resolved complaints

4. **`src/app/complaints/complaint-list/complaint-list.component.ts`**
   - Added `getPriorityColor()` method
   - Added `getPriorityClass()` method

5. **`src/app/complaints/complaint-list/complaint-list.html`**
   - Added priority column in table
   - Added priority badges with colors
   - Added highlighting for high-priority complaints

6. **`src/app/complaints/feedback/feedback.component.ts`** (NEW FILE)
   - New component for submitting feedback
   - Star rating interface
   - Feedback text area

7. **`src/app/admin/dashboard/dashboard.ts`**
   - Added analytics display
   - Added staff ratings table
   - Added poorly rated complaints table
   - Added priority display in complaint list

8. **`src/app/admin/admin.service.ts`**
   - Already has `getAnalytics()` method (no changes needed)

### New UI Features:

#### Priority System:
- **Priority Dropdown:** Users can select Low, Medium, High, or Critical when creating a complaint
- **Priority Badges:** Color-coded badges in complaint lists:
  - 🔴 Critical - Red (#dc3545)
  - 🟠 High - Orange (#fd7e14)
  - 🟡 Medium - Yellow (#ffc107)
  - 🟢 Low - Green (#28a745)
- **Auto-Highlighting:** High and Critical priority complaints have highlighted rows
- **Priority Sorting:** Complaints are automatically sorted by priority (Critical first)

#### Feedback System:
- **Star Rating:** Interactive 5-star rating system
- **Feedback Form:** Text area for optional feedback
- **Feedback Display:** Shows rating and feedback in complaint details
- **Admin Analytics:**
  - Average rating per staff member
  - Total resolved complaints per staff
  - Low ratings count (≤2 stars)
  - List of poorly rated complaints

---

## 🚀 How to Apply These Changes

### Step 1: Database Migration

**CRITICAL:** Run the migration script first!

```bash
# Using command line
mysql -u root -p complaint_management < server/src/config/db-migration-priority-feedback.sql

# Or manually execute the SQL in MySQL Workbench
```

### Step 2: Restart Backend Server

1. Stop your backend server (Ctrl+C)
2. Rebuild TypeScript:
   ```bash
   cd server
   npm run build
   ```
3. Start the server:
   ```bash
   npm run dev
   ```

### Step 3: Restart Frontend Server

1. Stop your frontend server (Ctrl+C)
2. Start it again:
   ```bash
   npm start
   ```

### Step 4: Clear Browser Cache (Optional but Recommended)

- Clear your browser cache or do a hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

---

## ✅ Testing the New Features

### Test Priority System:

1. **Create a Complaint with Priority:**
   - Login as a user
   - Go to `/complaints/new`
   - Fill in the form
   - Select a priority (try "Critical")
   - Submit
   - Verify the complaint appears with the priority badge

2. **View Priority in List:**
   - Go to `/complaints`
   - Check that priority badges are displayed
   - Verify high-priority complaints are highlighted

3. **Admin View:**
   - Login as admin
   - Go to `/admin/dashboard`
   - Verify priority is shown in unassigned complaints
   - Verify complaints are sorted by priority

### Test Feedback System:

1. **Resolve a Complaint:**
   - Login as staff
   - Go to `/staff/dashboard`
   - Update a complaint status to "Resolved"
   - Add resolution notes

2. **Submit Feedback:**
   - Login as the user who created the complaint
   - Go to `/complaints`
   - Click on the resolved complaint
   - You should see a feedback form
   - Select a star rating (1-5)
   - Optionally add feedback text
   - Submit

3. **View Feedback:**
   - The complaint details should now show the rating and feedback
   - Login as admin
   - Go to `/admin/dashboard`
   - Check the "Feedback Analytics" section
   - Verify staff ratings are displayed
   - Verify poorly rated complaints are listed

### Test Admin Analytics:

1. **View Analytics:**
   - Login as admin
   - Go to `/admin/dashboard`
   - Scroll to "Feedback Analytics" section
   - Verify:
     - Staff ratings table shows average ratings
     - Poorly rated complaints table shows complaints with rating ≤ 2

---

## 🔍 Troubleshooting

### Issue: "Column 'priority' doesn't exist"

**Solution:** You haven't run the database migration. Run the migration script first.

### Issue: Priority dropdown not showing

**Solution:** 
1. Clear browser cache
2. Restart frontend server
3. Check browser console for errors

### Issue: Feedback form not appearing

**Solution:**
1. Verify complaint status is "Resolved"
2. Verify you're logged in as the user who created the complaint
3. Verify the complaint doesn't already have a rating

### Issue: "Rating must be between 1 and 5" error

**Solution:** Make sure you select a star rating before submitting.

### Issue: Analytics not showing

**Solution:**
1. Make sure you're logged in as admin
2. Verify backend server is running
3. Check browser console for API errors

---

## 📊 Database Schema After Migration

### Updated `complaints` Table Structure:

```
+------------------+----------------------------------------+------+-----+
| Field            | Type                                   | Null | Key |
+------------------+----------------------------------------+------+-----+
| id               | INT                                    | NO   | PRI |
| user_id          | INT                                    | NO   | MUL |
| staff_id         | INT                                    | YES  | MUL |
| title            | VARCHAR(255)                           | NO   |     |
| description      | TEXT                                  | NO   |     |
| category         | VARCHAR(100)                          | NO   | MUL |
| priority         | ENUM('Low','Medium','High','Critical') | NO   | MUL | ← NEW
| status           | ENUM(...)                             | NO   | MUL |
| attachments      | VARCHAR(500)                           | YES  |     |
| resolution_notes | TEXT                                  | YES  |     |
| rating           | INT                                   | YES  |     | ← NEW
| feedback_text    | TEXT                                  | YES  |     | ← NEW
| created_at       | TIMESTAMP                             | NO   |     |
| updated_at       | TIMESTAMP                             | NO   |     |
+------------------+----------------------------------------+------+-----+
```

---

## 🎓 Summary

### What Was Added:

1. **Priority System:**
   - Database: `priority` column (ENUM)
   - Backend: Priority validation and sorting
   - Frontend: Priority dropdown, badges, highlighting

2. **Feedback System:**
   - Database: `rating` and `feedback_text` columns
   - Backend: Feedback endpoint, analytics
   - Frontend: Star rating component, feedback form, analytics display

### Key Points:

- ✅ **Database migration is REQUIRED** - Run it before testing
- ✅ All existing complaints get 'Medium' priority by default
- ✅ Feedback can only be submitted once per resolved complaint
- ✅ Priority sorting puts Critical complaints first
- ✅ Admin can see staff performance metrics

---

## 📝 Next Steps

After applying these changes:

1. ✅ Run database migration
2. ✅ Restart backend server
3. ✅ Restart frontend server
4. ✅ Test priority system
5. ✅ Test feedback system
6. ✅ Verify admin analytics

**You're all set!** The new features are now available in your application.

---

## 🆘 Need Help?

If you encounter any issues:

1. Check the browser console for errors
2. Check the backend server logs
3. Verify database migration was successful
4. Ensure all files were updated correctly
5. Try clearing browser cache

---

**Good luck with your presentation! 🎉**




