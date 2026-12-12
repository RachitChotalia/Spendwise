package com.spendwise.model.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

/**
 * Tracks immutable double-entry reversals without mutating or deleting
 * original journal_entries rows.
 */
@Entity
@Table(name = "journal_reversals")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JournalReversal {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "original_entry_id", nullable = false, unique = true)
    private JournalEntry originalEntry;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reversal_entry_id", nullable = false, unique = true)
    private JournalEntry reversalEntry;

    @Column(length = 255)
    private String reason;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
