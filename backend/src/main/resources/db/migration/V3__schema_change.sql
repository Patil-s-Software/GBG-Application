-- ---------------------------------------------------------
-- 1. GROUPS TABLE (user_groups)
-- ---------------------------------------------------------
-- Add the missing soft delete flag
ALTER TABLE `user_groups` ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT FALSE;

-- Rename 'name' to 'g_name' to match the @Column(name = "g_name") in Java
ALTER TABLE `user_groups` CHANGE COLUMN name g_name VARCHAR(50) NOT NULL;

-- Ensure group_id is BINARY(16) for Hibernate 6 UUID mapping
ALTER TABLE `user_groups` MODIFY group_id BINARY(16) NOT NULL;


-- ---------------------------------------------------------
-- 2. EXPENSES TABLE
-- ---------------------------------------------------------
-- Ensure group_id is BINARY(16) for Hibernate 6 UUID mapping
ALTER TABLE expenses MODIFY group_id BINARY(16) NULL;

-- Add the missing columns dictated by the Expense.java entity
ALTER TABLE expenses ADD COLUMN creator_id BIGINT NOT NULL DEFAULT 1;
ALTER TABLE expenses ADD COLUMN time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE expenses ADD COLUMN category VARCHAR(255) NULL;
ALTER TABLE expenses ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT FALSE;

-- Drop the default behavior for future inserts
ALTER TABLE expenses ALTER COLUMN creator_id DROP DEFAULT;
ALTER TABLE expenses ALTER COLUMN time DROP DEFAULT;

-- Link the foreign keys
ALTER TABLE expenses ADD CONSTRAINT fk_expenses_payer FOREIGN KEY (payer_id) REFERENCES users(user_id);
ALTER TABLE expenses ADD CONSTRAINT fk_expenses_creator FOREIGN KEY (creator_id) REFERENCES users(user_id);


-- ---------------------------------------------------------
-- 3. SPLITS TABLE
-- ---------------------------------------------------------
-- Drop legacy columns
ALTER TABLE splits DROP COLUMN is_settled;

-- Rename columns using MariaDB CHANGE COLUMN syntax
ALTER TABLE splits CHANGE COLUMN amount_owed amount DECIMAL(10,2) NOT NULL;
ALTER TABLE splits CHANGE COLUMN user_id for_paid_user_id BIGINT NOT NULL;

-- Link the foreign key to the user table
ALTER TABLE splits ADD CONSTRAINT fk_splits_user FOREIGN KEY (for_paid_user_id) REFERENCES users(user_id) ON DELETE CASCADE;


-- ---------------------------------------------------------
-- 4. SETTLEMENTS TABLE
-- ---------------------------------------------------------
-- Drop legacy DDL columns that do not exist in the Settlement.java entity
ALTER TABLE settlements DROP COLUMN mode;
ALTER TABLE settlements DROP COLUMN reference_id;
ALTER TABLE settlements DROP COLUMN status;

-- FIX: Drop the incompatible UUID Primary Key entirely, then recreate it as a BIGINT.
-- This bypasses the data truncation error safely.
ALTER TABLE settlements DROP PRIMARY KEY, DROP COLUMN id, ADD COLUMN settlement_id BIGINT AUTO_INCREMENT PRIMARY KEY FIRST;

-- Rename remaining columns to match Java entities
ALTER TABLE settlements CHANGE COLUMN payer_id who_id BIGINT NOT NULL;
ALTER TABLE settlements CHANGE COLUMN payee_id for_whom_id BIGINT NOT NULL;
ALTER TABLE settlements CHANGE COLUMN created_at time DATETIME NOT NULL;
