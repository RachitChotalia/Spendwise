-- V5__create_categories_table.sql

CREATE TABLE categories (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    icon        VARCHAR(50),
    color       VARCHAR(7),            -- hex color like #FF5733
    parent_id   UUID         REFERENCES categories(id),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT uq_category_name_per_user UNIQUE (user_id, name)
);

CREATE INDEX idx_categories_user ON categories (user_id);

-- Link journal entries to categories (optional, many-to-one)
ALTER TABLE journal_entries
    ADD COLUMN category_id UUID REFERENCES categories(id);

CREATE INDEX idx_je_category ON journal_entries (category_id);
