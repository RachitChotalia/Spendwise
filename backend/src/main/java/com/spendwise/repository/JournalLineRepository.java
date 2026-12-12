package com.spendwise.repository;

import com.spendwise.model.entity.JournalLine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface JournalLineRepository extends JpaRepository<JournalLine, UUID> {

    List<JournalLine> findAllByJournalEntryId(UUID journalEntryId);

    List<JournalLine> findAllByAccountId(UUID accountId);

    boolean existsByAccountId(UUID accountId);
}
