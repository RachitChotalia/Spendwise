-- V2__create_accounts_table.sql
-- Chart of accounts for double-entry bookkeeping.
-- account_type: ASSET, LIABILITY, EQUITY, INCOME, EXPENSE

CREATE TABLE accounts (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name           VARCHAR(255) NOT NULL,
    account_type   VARCHAR(20)  NOT NULL,
    currency       VARCHAR(3)   NOT NULL DEFAULT 'INR',
    is_default     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT chk_account_type CHECK (
        account_type IN ('ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE')
    ),
    CONSTRAINT uq_account_name_per_user UNIQUE (user_id, name)
);

CREATE INDEX idx_accounts_user ON accounts (user_id);
CREATE INDEX idx_accounts_type ON accounts (user_id, account_type);
