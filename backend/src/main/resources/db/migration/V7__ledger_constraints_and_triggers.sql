-- V7__ledger_constraints_and_triggers.sql
-- 1. Deferred constraint trigger: SUM(amount) per journal_entry must = 0.
-- 2. Immutability triggers: prevent UPDATE/DELETE on journal_entries and journal_lines.
-- 3. Audit trigger on journal_entries INSERT.

-- ============================================================
-- 1. Deferred balanced-entry validation
-- ============================================================

CREATE OR REPLACE FUNCTION fn_check_journal_balance()
RETURNS TRIGGER AS $$
DECLARE
    v_sum NUMERIC(20,2);
BEGIN
    SELECT COALESCE(SUM(amount), 0) INTO v_sum
    FROM journal_lines
    WHERE journal_entry_id = NEW.journal_entry_id;

    IF v_sum <> 0 THEN
        RAISE EXCEPTION 'Journal entry % is unbalanced: sum = %',
            NEW.journal_entry_id, v_sum;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Use CONSTRAINT trigger so it can be DEFERRABLE
CREATE CONSTRAINT TRIGGER trg_check_journal_balance
    AFTER INSERT ON journal_lines
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW
    EXECUTE FUNCTION fn_check_journal_balance();

-- ============================================================
-- 2. Immutability triggers
-- ============================================================

CREATE OR REPLACE FUNCTION fn_prevent_update()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Updates are not allowed on immutable table %', TG_TABLE_NAME;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION fn_prevent_delete()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Deletes are not allowed on immutable table %', TG_TABLE_NAME;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- journal_entries: no UPDATE or DELETE
CREATE TRIGGER trg_journal_entries_no_update
    BEFORE UPDATE ON journal_entries
    FOR EACH ROW EXECUTE FUNCTION fn_prevent_update();

CREATE TRIGGER trg_journal_entries_no_delete
    BEFORE DELETE ON journal_entries
    FOR EACH ROW EXECUTE FUNCTION fn_prevent_delete();

-- journal_lines: no UPDATE or DELETE
CREATE TRIGGER trg_journal_lines_no_update
    BEFORE UPDATE ON journal_lines
    FOR EACH ROW EXECUTE FUNCTION fn_prevent_update();

CREATE TRIGGER trg_journal_lines_no_delete
    BEFORE DELETE ON journal_lines
    FOR EACH ROW EXECUTE FUNCTION fn_prevent_delete();

-- ============================================================
-- 3. Audit trigger for journal_entries INSERT
-- ============================================================

CREATE OR REPLACE FUNCTION fn_audit_journal_entry()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_log (table_name, record_id, action, new_data, performed_by)
    VALUES (
        'journal_entries',
        NEW.id,
        'INSERT',
        row_to_json(NEW)::jsonb,
        NEW.user_id
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_journal_entry
    AFTER INSERT ON journal_entries
    FOR EACH ROW EXECUTE FUNCTION fn_audit_journal_entry();
