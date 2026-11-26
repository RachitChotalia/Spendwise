-- V8__seed_data.sql
-- Default accounts and categories are created per-user at registration time
-- via the application layer (AccountService / CategoryService).
--
-- This migration provides a function the app can call, keeping seed logic
-- inside the database for consistency.

-- ============================================================
-- Function: seed_default_accounts(p_user_id UUID)
-- ============================================================
CREATE OR REPLACE FUNCTION seed_default_accounts(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
    INSERT INTO accounts (user_id, name, account_type, is_default) VALUES
        (p_user_id, 'Cash',              'ASSET',    TRUE),
        (p_user_id, 'Bank Account',      'ASSET',    FALSE),
        (p_user_id, 'Credit Card',       'LIABILITY', FALSE),
        (p_user_id, 'Salary',            'INCOME',   TRUE),
        (p_user_id, 'Freelance Income',  'INCOME',   FALSE),
        (p_user_id, 'Food & Dining',     'EXPENSE',  FALSE),
        (p_user_id, 'Transportation',    'EXPENSE',  FALSE),
        (p_user_id, 'Utilities',         'EXPENSE',  FALSE),
        (p_user_id, 'Entertainment',     'EXPENSE',  FALSE),
        (p_user_id, 'Shopping',          'EXPENSE',  FALSE),
        (p_user_id, 'Healthcare',        'EXPENSE',  FALSE),
        (p_user_id, 'Education',         'EXPENSE',  FALSE),
        (p_user_id, 'Rent',              'EXPENSE',  FALSE),
        (p_user_id, 'Investments',       'ASSET',    FALSE),
        (p_user_id, 'Opening Balance',   'EQUITY',   TRUE);
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- Function: seed_default_categories(p_user_id UUID)
-- ============================================================
CREATE OR REPLACE FUNCTION seed_default_categories(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
    INSERT INTO categories (user_id, name, icon, color) VALUES
        (p_user_id, 'Food & Dining',    'utensils',       '#FF6B6B'),
        (p_user_id, 'Transportation',   'car',            '#4ECDC4'),
        (p_user_id, 'Shopping',         'shopping-bag',   '#45B7D1'),
        (p_user_id, 'Entertainment',    'film',           '#96CEB4'),
        (p_user_id, 'Utilities',        'zap',            '#FFEAA7'),
        (p_user_id, 'Healthcare',       'heart',          '#DDA0DD'),
        (p_user_id, 'Education',        'book',           '#98D8C8'),
        (p_user_id, 'Rent',             'home',           '#F7DC6F'),
        (p_user_id, 'Salary',           'briefcase',      '#82E0AA'),
        (p_user_id, 'Investments',      'trending-up',    '#85C1E9'),
        (p_user_id, 'Gifts',            'gift',           '#F0B27A'),
        (p_user_id, 'Travel',           'map-pin',        '#BB8FCE'),
        (p_user_id, 'Insurance',        'shield',         '#AED6F1'),
        (p_user_id, 'Personal Care',    'smile',          '#F5B7B1'),
        (p_user_id, 'Miscellaneous',    'more-horizontal','#D5DBDB');
END;
$$ LANGUAGE plpgsql;
