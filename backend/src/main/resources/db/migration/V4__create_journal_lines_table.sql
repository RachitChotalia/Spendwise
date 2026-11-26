-- V4__create_journal_lines_table.sql
-- Individual debit/credit lines.  Positive = debit, negative = credit.

CREATE TABLE journal_lines (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    journal_entry_id UUID          NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
    account_id       UUID          NOT NULL REFERENCES accounts(id),
    amount           NUMERIC(20,2) NOT NULL,
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT chk_non_zero_amount CHECK (amount <> 0)
);

CREATE INDEX idx_jl_entry   ON journal_lines (journal_entry_id);
CREATE INDEX idx_jl_account ON journal_lines (account_id);
