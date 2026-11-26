package com.spendwise.repository;

import com.spendwise.model.entity.JournalEntry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface JournalEntryRepository extends JpaRepository<JournalEntry, UUID> {

    Page<JournalEntry> findAllByUserIdOrderByEntryDateDescCreatedAtDesc(UUID userId, Pageable pageable);

    Optional<JournalEntry> findByIdAndUserId(UUID id, UUID userId);

    Optional<JournalEntry> findByIdempotencyKey(String idempotencyKey);

    /**
     * Monthly totals by account type (INCOME vs EXPENSE) for a given user and date range.
     * Returns rows of [year, month, accountType, sumAmount].
     */
    @Query("""
            SELECT EXTRACT(YEAR FROM je.entryDate),
                   EXTRACT(MONTH FROM je.entryDate),
                   a.accountType,
                   COALESCE(SUM(ABS(jl.amount)), 0)
            FROM JournalEntry je
            JOIN je.lines jl
            JOIN jl.account a
            WHERE je.user.id = :userId
              AND je.entryDate BETWEEN :startDate AND :endDate
              AND a.accountType IN ('INCOME', 'EXPENSE')
            GROUP BY EXTRACT(YEAR FROM je.entryDate),
                     EXTRACT(MONTH FROM je.entryDate),
                     a.accountType
            ORDER BY EXTRACT(YEAR FROM je.entryDate),
                     EXTRACT(MONTH FROM je.entryDate)
            """)
    List<Object[]> findMonthlyTotalsByType(
            @Param("userId") UUID userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * Category breakdown for expense accounts in a date range.
     * Returns rows of [categoryName, icon, color, sumAmount].
     */
    @Query("""
            SELECT c.name, c.icon, c.color,
                   COALESCE(SUM(ABS(jl.amount)), 0)
            FROM JournalEntry je
            JOIN je.lines jl
            JOIN jl.account a
            LEFT JOIN je.category c
            WHERE je.user.id = :userId
              AND je.entryDate BETWEEN :startDate AND :endDate
              AND a.accountType = 'EXPENSE'
              AND jl.amount > 0
            GROUP BY c.name, c.icon, c.color
            ORDER BY SUM(ABS(jl.amount)) DESC
            """)
    List<Object[]> findCategoryBreakdown(
            @Param("userId") UUID userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    /**
     * Spending trend over the last N months — total expense per month.
     * Returns rows of [year, month, totalExpense].
     */
    @Query("""
            SELECT EXTRACT(YEAR FROM je.entryDate),
                   EXTRACT(MONTH FROM je.entryDate),
                   COALESCE(SUM(ABS(jl.amount)), 0)
            FROM JournalEntry je
            JOIN je.lines jl
            JOIN jl.account a
            WHERE je.user.id = :userId
              AND je.entryDate >= :since
              AND a.accountType = 'EXPENSE'
              AND jl.amount > 0
            GROUP BY EXTRACT(YEAR FROM je.entryDate),
                     EXTRACT(MONTH FROM je.entryDate)
            ORDER BY EXTRACT(YEAR FROM je.entryDate),
                     EXTRACT(MONTH FROM je.entryDate)
            """)
    List<Object[]> findSpendingTrend(
            @Param("userId") UUID userId,
            @Param("since") LocalDate since);
}
