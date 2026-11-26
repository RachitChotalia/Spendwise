package com.spendwise.repository;

import com.spendwise.model.entity.Account;
import com.spendwise.model.entity.AccountType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AccountRepository extends JpaRepository<Account, UUID> {

    List<Account> findAllByUserIdOrderByAccountTypeAscNameAsc(UUID userId);

    List<Account> findAllByUserIdAndAccountType(UUID userId, AccountType accountType);

    /**
     * Compute the balance for every account belonging to a user.
     * Balance = SUM(journal_lines.amount) grouped by account.
     */
    @Query("""
            SELECT a.id, a.name, a.accountType, COALESCE(SUM(jl.amount), 0)
            FROM Account a
            LEFT JOIN JournalLine jl ON jl.account = a
            WHERE a.user.id = :userId
            GROUP BY a.id, a.name, a.accountType
            ORDER BY a.accountType, a.name
            """)
    List<Object[]> findAccountBalancesByUserId(@Param("userId") UUID userId);
}
