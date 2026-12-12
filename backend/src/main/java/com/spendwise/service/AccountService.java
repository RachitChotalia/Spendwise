package com.spendwise.service;

import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.entity.Account;
import com.spendwise.model.entity.AccountType;
import com.spendwise.model.entity.User;
import com.spendwise.repository.AccountRepository;
import com.spendwise.repository.JournalLineRepository;
import com.spendwise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for managing the chart of accounts.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AccountService {

    private final AccountRepository accountRepository;
    private final JournalLineRepository journalLineRepository;
    private final UserRepository userRepository;

    /**
     * Returns all accounts for the given user.
     *
     * @param userId the owner's UUID
     * @return list of accounts ordered by type then name
     */
    @Transactional(readOnly = true)
    public List<Account> getAccountsForUser(UUID userId) {
        return accountRepository.findAllByUserIdOrderByAccountTypeAscNameAsc(userId);
    }

    /**
     * Returns accounts of a specific type for the given user.
     *
     * @param userId      the owner's UUID
     * @param accountType the type filter
     * @return filtered list of accounts
     */
    @Transactional(readOnly = true)
    public List<Account> getAccountsByType(UUID userId, AccountType accountType) {
        return accountRepository.findAllByUserIdAndAccountType(userId, accountType);
    }

    /**
     * Seeds the default chart of accounts for a newly registered user
     * by calling the database function {@code seed_default_accounts}.
     *
     * @param userId the new user's UUID
     */
    @Transactional
    public void seedDefaultAccounts(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        List<Account> defaults = List.of(
                buildAccount(user, "Cash", AccountType.ASSET, true),
                buildAccount(user, "Bank Account", AccountType.ASSET, false),
                buildAccount(user, "Credit Card", AccountType.LIABILITY, false),
                buildAccount(user, "Salary", AccountType.INCOME, true),
                buildAccount(user, "Freelance Income", AccountType.INCOME, false),
                buildAccount(user, "Food & Dining", AccountType.EXPENSE, false),
                buildAccount(user, "Transportation", AccountType.EXPENSE, false),
                buildAccount(user, "Utilities", AccountType.EXPENSE, false),
                buildAccount(user, "Entertainment", AccountType.EXPENSE, false),
                buildAccount(user, "Shopping", AccountType.EXPENSE, false),
                buildAccount(user, "Healthcare", AccountType.EXPENSE, false),
                buildAccount(user, "Education", AccountType.EXPENSE, false),
                buildAccount(user, "Rent", AccountType.EXPENSE, false),
                buildAccount(user, "Investments", AccountType.ASSET, false),
                buildAccount(user, "Opening Balance", AccountType.EQUITY, true)
        );

        accountRepository.saveAll(defaults);
        log.info("Seeded {} default accounts for user {}", defaults.size(), userId);
    }

    /**
     * Creates a custom account for a user.
     *
     * @param userId      the owner's UUID
     * @param name        account name
     * @param accountType account type
     * @return the created account
     */
    @Transactional
    public Account createAccount(UUID userId, String name, AccountType accountType) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Account account = Account.builder()
                .user(user)
                .name(name)
                .accountType(accountType)
                .build();

        return accountRepository.save(account);
    }

    /**
     * Deletes a custom account that has no ledger postings.
     */
    @Transactional
    public void deleteAccount(UUID userId, UUID accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", accountId));

        if (!account.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Account does not belong to user");
        }
        if (Boolean.TRUE.equals(account.getIsDefault())) {
            throw new IllegalArgumentException("Default system accounts cannot be deleted");
        }
        if (journalLineRepository.existsByAccountId(accountId)) {
            throw new IllegalArgumentException("Accounts with ledger history cannot be deleted");
        }

        accountRepository.delete(account);
        log.info("Deleted unused account {} ({}) for user {}", account.getName(), accountId, userId);
    }

    private Account buildAccount(User user, String name, AccountType type, boolean isDefault) {
        return Account.builder()
                .user(user)
                .name(name)
                .accountType(type)
                .isDefault(isDefault)
                .build();
    }
}
