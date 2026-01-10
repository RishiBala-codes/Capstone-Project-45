-- Migration Script: Add Priority and Feedback Features
-- Run this script on your existing database to add the new features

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




