-- ==========================================
-- 1. SEED USERS
-- ==========================================
-- Note: The password for all three users is hashed using BCrypt.
-- The plain text password is 'password123' for testing your login API.
INSERT INTO users (user_id, email, username, password, full_name, mobile_number) VALUES
(1, 'bhushan@example.com', 'bhushan_patil', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HCGKKG.W5RRRKG7G5QO.O', 'Bhushan Patil', '9876543210'),
(2, 'rahul@example.com', 'rahul_sharma', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HCGKKG.W5RRRKG7G5QO.O', 'Rahul Sharma', '9876543211'),
(3, 'amit@example.com', 'amit_verma', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HCGKKG.W5RRRKG7G5QO.O', 'Amit Verma', '9876543212');

-- ==========================================
-- 2. SEED A GROUP (Using a static UUID for easy testing)
-- ==========================================
INSERT INTO user_groups (group_id, g_name, description, group_category, created_by) VALUES
('11111111-2222-3333-4444-555555555555', 'Pune Flatmates', 'Shared flat expenses in Pune', 'FLATMATES', 1);

-- ==========================================
-- 3. SEED GROUP MEMBERS
-- ==========================================
INSERT INTO group_members (user_id, group_id, is_admin) VALUES
(1, '11111111-2222-3333-4444-555555555555', TRUE),  -- Bhushan (Admin)
(2, '11111111-2222-3333-4444-555555555555', FALSE), -- Rahul
(3, '11111111-2222-3333-4444-555555555555', FALSE); -- Amit

-- ==========================================
-- 4. SEED EXPENSES
-- ==========================================
-- Expense 1: Dmart Groceries paid by Bhushan (₹3000)
INSERT INTO expenses (expense_id, group_id, amount, creator_id, payer_id, time, description, main_category, sub_category, receipt_items, created_by, updated_by) VALUES
(1, '11111111-2222-3333-4444-555555555555', 3000.00, 1, 1, '2026-08-01 10:00:00', 'Dmart Monthly Groceries', 'FOOD_AND_BEVERAGES', 'GROCERIES', 'Aata, Dal, Rice, Maggi, Soap', 1, 1);

-- Expense 2: MSEB Bill paid by Rahul (₹1500)
INSERT INTO expenses (expense_id, group_id, amount, creator_id, payer_id, time, description, main_category, sub_category, receipt_items, created_by, updated_by) VALUES
(2, '11111111-2222-3333-4444-555555555555', 1500.00, 2, 2, '2026-08-05 14:30:00', 'MSEB Electricity Bill', 'HOUSING', 'ELECTRICITY_AND_BILLS', 'July electricity bill', 2, 2);

-- ==========================================
-- 5. SEED SPLITS (How the expenses are divided)
-- ==========================================
-- Splitting the ₹3000 Dmart bill equally (₹1000 each)
INSERT INTO splits (expense_id, for_paid_user_id, amount) VALUES
(1, 1, 1000.00),
(1, 2, 1000.00),
(1, 3, 1000.00);

-- Splitting the ₹1500 MSEB bill equally (₹500 each)
INSERT INTO splits (expense_id, for_paid_user_id, amount) VALUES
(2, 1, 500.00),
(2, 2, 500.00),
(2, 3, 500.00);

-- ==========================================
-- 6. SEED HISTORY (Activity Feed)
-- ==========================================
INSERT INTO history (group_id, type, amount, id_ref_type, action, time) VALUES
('11111111-2222-3333-4444-555555555555', 'GROUP', 0.00, 1, 'CREATED', '2026-07-31 09:00:00'),
('11111111-2222-3333-4444-555555555555', 'EXPENSE', 3000.00, 1, 'CREATED', '2026-08-01 10:00:00'),
('11111111-2222-3333-4444-555555555555', 'EXPENSE', 1500.00, 2, 'CREATED', '2026-08-05 14:30:00');