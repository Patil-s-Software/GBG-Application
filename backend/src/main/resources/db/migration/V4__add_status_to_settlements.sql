-- Add the status column with a default value of 'PENDING'
ALTER TABLE settlements
ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'PENDING';