-- ==========================================================
-- SYNORA AI - PostgreSQL Row-Level Security (RLS) Policies
-- Enforces database-level tenant isolation for user-owned data
-- ==========================================================

-- 1. Enable RLS on all user-owned tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE smart_notifications ENABLE ROW LEVEL SECURITY;

-- 2. Create isolation policies based on session user variable
-- Sets up current_setting('app.current_user_id') enforcement

-- Transactions Policy
DROP POLICY IF EXISTS transactions_user_isolation_policy ON transactions;
CREATE POLICY transactions_user_isolation_policy ON transactions
    FOR ALL
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer);

-- Budgets Policy
DROP POLICY IF EXISTS budgets_user_isolation_policy ON budgets;
CREATE POLICY budgets_user_isolation_policy ON budgets
    FOR ALL
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer);

-- Savings Goals Policy
DROP POLICY IF EXISTS savings_goals_user_isolation_policy ON savings_goals;
CREATE POLICY savings_goals_user_isolation_policy ON savings_goals
    FOR ALL
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer);

-- Subscriptions Policy
DROP POLICY IF EXISTS subscriptions_user_isolation_policy ON subscriptions;
CREATE POLICY subscriptions_user_isolation_policy ON subscriptions
    FOR ALL
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer);

-- Smart Notifications Policy
DROP POLICY IF EXISTS smart_notifications_user_isolation_policy ON smart_notifications;
CREATE POLICY smart_notifications_user_isolation_policy ON smart_notifications
    FOR ALL
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer);

-- Users Policy: users can only see and modify their own account profile
DROP POLICY IF EXISTS users_self_isolation_policy ON users;
CREATE POLICY users_self_isolation_policy ON users
    FOR ALL
    USING (id = NULLIF(current_setting('app.current_user_id', true), '')::integer)
    WITH CHECK (id = NULLIF(current_setting('app.current_user_id', true), '')::integer);
