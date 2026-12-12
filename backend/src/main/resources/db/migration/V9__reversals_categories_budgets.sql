-- V9__reversals_categories_budgets.sql
-- 1. Immutable reversal tracking for double-entry transactions
-- 2. Soft-archive support on categories used by immutable ledger entries
-- 3. Category monthly budgets for real-time burn & overrun alerts

-- ============================================================
-- 1. Journal Reversals
-- ============================================================
CREATE TABLE journal_reversals (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    original_entry_id UUID         NOT NULL UNIQUE REFERENCES journal_entries(id),
    reversal_entry_id UUID         NOT NULL UNIQUE REFERENCES journal_entries(id),
    reason            VARCHAR(255),
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_jr_user     ON journal_reversals (user_id);
CREATE INDEX idx_jr_original ON journal_reversals (original_entry_id);
CREATE INDEX idx_jr_reversal ON journal_reversals (reversal_entry_id);

-- ============================================================
-- 2. Category Archiving (preserves historical immutable entries)
-- ============================================================
ALTER TABLE categories
    ADD COLUMN archived BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE categories
    DROP CONSTRAINT uq_category_name_per_user;

CREATE UNIQUE INDEX uq_active_category_name_per_user
    ON categories (user_id, name)
    WHERE archived = FALSE;

-- ============================================================
-- 3. Smart Category Budgets
-- ============================================================
CREATE TABLE budgets (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id         UUID           NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    monthly_limit       NUMERIC(20, 2) NOT NULL CHECK (monthly_limit > 0),
    alert_threshold_pct INT            NOT NULL DEFAULT 80 CHECK (alert_threshold_pct BETWEEN 1 AND 100),
    created_at          TIMESTAMPTZ    NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ    NOT NULL DEFAULT now(),

    CONSTRAINT uq_budget_user_category UNIQUE (user_id, category_id)
);

CREATE INDEX idx_budgets_user ON budgets (user_id);
