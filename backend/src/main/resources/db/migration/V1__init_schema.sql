-- ==========================================
-- 1. USERS TABLE
-- ==========================================
CREATE TABLE users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(255) DEFAULT 'default-avatar.svg' NOT NULL,
    mobile_number VARCHAR(10) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- ==========================================
-- 2. AUTH & SECURITY TABLES
-- ==========================================
CREATE TABLE refresh_token (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(255) NOT NULL UNIQUE,
    expiry_date DATETIME NOT NULL,
    user_id BIGINT,

    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE email_otp (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    is_used BOOLEAN DEFAULT FALSE NOT NULL,
    attempts INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- ==========================================
-- 3. FEEDBACK TABLE
-- ==========================================
CREATE TABLE feedbacks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    rating INT NOT NULL,
    message VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,

    CONSTRAINT fk_feedback_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- ==========================================
-- 4. GROUPS & MEMBERSHIP
-- ==========================================
CREATE TABLE user_groups (
    group_id VARCHAR(36) PRIMARY KEY,
    g_name VARCHAR(50) NOT NULL,
    description VARCHAR(100),
    group_category VARCHAR(50) NOT NULL,
    created_by BIGINT NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE group_members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    group_id VARCHAR(36) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,

    CONSTRAINT fk_gm_user FOREIGN KEY (user_id) REFERENCES users(user_id),
    CONSTRAINT fk_gm_group FOREIGN KEY (group_id) REFERENCES user_groups(group_id),

    -- Composite unique constraint to prevent duplicate memberships
    UNIQUE KEY uk_user_group (user_id, group_id)
);

-- ==========================================
-- 5. EXPENSES & SPLITS
-- ==========================================
CREATE TABLE expenses (
    expense_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_id VARCHAR(36) NULL,
    amount DECIMAL(10, 2) NOT NULL,
    creator_id BIGINT NOT NULL,
    payer_id BIGINT NOT NULL,
    time DATETIME NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL,
    description VARCHAR(255) NOT NULL,

    -- Hierarchical Categories
    main_category VARCHAR(50) NOT NULL,
    sub_category VARCHAR(50) NOT NULL,
    receipt_items TEXT,

    -- Audit fields
    created_by BIGINT NOT NULL,
    updated_by BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,

    CONSTRAINT fk_exp_creator FOREIGN KEY (creator_id) REFERENCES users(user_id),
    CONSTRAINT fk_exp_payer FOREIGN KEY (payer_id) REFERENCES users(user_id)
);

CREATE TABLE splits (
    split_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    expense_id BIGINT NOT NULL,
    for_paid_user_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,

    CONSTRAINT fk_split_expense FOREIGN KEY (expense_id) REFERENCES expenses(expense_id),
    CONSTRAINT fk_split_user FOREIGN KEY (for_paid_user_id) REFERENCES users(user_id)
);

-- ==========================================
-- 6. SETTLEMENTS (The Ledger)
-- ==========================================
CREATE TABLE settlements (
    settlement_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    amount DECIMAL(10, 2) NOT NULL,
    who_id BIGINT NOT NULL,
    for_whom_id BIGINT NOT NULL,
    time DATETIME NOT NULL,

    CONSTRAINT fk_settle_who FOREIGN KEY (who_id) REFERENCES users(user_id),
    CONSTRAINT fk_settle_for_whom FOREIGN KEY (for_whom_id) REFERENCES users(user_id)
);

-- ==========================================
-- 7. HISTORY (Activity Feed)
-- ==========================================
CREATE TABLE history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_id VARCHAR(36) NULL,
    type VARCHAR(50) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    id_ref_type BIGINT NOT NULL,
    action VARCHAR(50) NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL,
    time TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);