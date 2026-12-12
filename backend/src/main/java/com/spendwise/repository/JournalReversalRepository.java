package com.spendwise.repository;

import com.spendwise.model.entity.JournalReversal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface JournalReversalRepository extends JpaRepository<JournalReversal, UUID> {

    boolean existsByOriginalEntryId(UUID originalEntryId);

    boolean existsByReversalEntryId(UUID reversalEntryId);

    Optional<JournalReversal> findByOriginalEntryId(UUID originalEntryId);

    List<JournalReversal> findAllByUserId(UUID userId);
}
