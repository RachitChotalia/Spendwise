-- V3__create_journal_entries_table.sql
-- Header for each double-entry transaction.

CREATE TABLE journal_entries (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    idempotency_key  VARCHAR(255),
    description      VARCHAR(500)  NOT NULL,
    entry_date       DATE          NOT NULL DEFAULT CURRENT_DATE,
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT uq_idempotency_key UNIQUE (idempotency_key)
);

CREATE INDEX idx_je_user       ON journal_entries (user_id);
CREATE INDEX idx_je_entry_date ON journal_entries (user_id, entry_date);
CREATE INDEX idx_je_created_at ON journal_entries (user_id, created_at);
