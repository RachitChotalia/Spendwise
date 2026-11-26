package com.spendwise.service;

import com.spendwise.exception.DuplicateRequestException;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.exception.UnbalancedEntryException;
import com.spendwise.model.dto.TransactionRequest;
import com.spendwise.model.dto.TransactionResponse;
import com.spendwise.model.entity.*;
import com.spendwise.repository.AccountRepository;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.JournalEntryRepository;
import com.spendwise.repository.UserRepository;
import com.spendwise.util.CurrencyUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Core transaction service.
 * Creates double-entry journal entries with idempotency protection.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionService {

    private final JournalEntryRepository journalEntryRepository;
    private final AccountRepository accountRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final IdempotencyService idempotencyService;

    /**
     * Creates a new double-entry journal entry.
     * <p>
     * Validates that:
     * <ul>
     *   <li>The idempotency key has not been used before</li>
     *   <li>The sum of all line amounts equals zero</li>
     *   <li>All referenced accounts belong to the user</li>
     * </ul>
     * The deferred database constraint trigger also validates balance at commit.
     *
     * @param userId         the authenticated user's UUID
     * @param request        the transaction request
     * @param idempotencyKey the client-supplied idempotency key
     * @return the created transaction response
     */
    @Transactional
    public TransactionResponse createTransaction(UUID userId, TransactionRequest request, String idempotencyKey) {
        // 1. Idempotency check
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            if (!idempotencyService.tryAcquire(idempotencyKey)) {
                // Check if there's a completed result
                String status = idempotencyService.getStatus(idempotencyKey);
                if (status != null && status.startsWith("COMPLETED:")) {
                    String existingId = status.substring("COMPLETED:".length());
                    JournalEntry existing = journalEntryRepository.findById(UUID.fromString(existingId))
                            .orElseThrow(() -> new ResourceNotFoundException("JournalEntry", "id", existingId));
                    return mapToResponse(existing);
                }
                throw new DuplicateRequestException(
                        "Request with idempotency key '" + idempotencyKey + "' is already being processed");
            }
        }

        // 2. Application-level balance validation (fail fast before hitting DB)
        BigDecimal sum = request.lines().stream()
                .map(TransactionRequest.LineItem::amount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (sum.compareTo(BigDecimal.ZERO) != 0) {
            throw new UnbalancedEntryException(
                    "Journal entry lines must sum to zero, but sum is: " + sum);
        }

        // 3. Resolve user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        // 4. Resolve optional category
        Category category = null;
        if (request.categoryId() != null) {
            category = categoryRepository.findByIdAndUserId(request.categoryId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.categoryId()));
        }

        // 5. Build journal entry
        JournalEntry entry = JournalEntry.builder()
                .user(user)
                .idempotencyKey(idempotencyKey)
                .description(request.description())
                .entryDate(request.entryDate() != null ? request.entryDate() : LocalDate.now())
                .category(category)
                .build();

        // 6. Build journal lines
        for (TransactionRequest.LineItem lineItem : request.lines()) {
            Account account = accountRepository.findById(lineItem.accountId())
                    .orElseThrow(() -> new ResourceNotFoundException("Account", "id", lineItem.accountId()));

            // Ensure the account belongs to this user
            if (!account.getUser().getId().equals(userId)) {
                throw new IllegalArgumentException("Account " + lineItem.accountId() + " does not belong to user");
            }

            JournalLine line = JournalLine.builder()
                    .account(account)
                    .amount(lineItem.amount())
                    .build();

            entry.addLine(line);
        }

        // 7. Persist (deferred constraint trigger validates balance at commit)
        entry = journalEntryRepository.save(entry);
        log.info("Created journal entry {} with {} lines for user {}",
                entry.getId(), entry.getLines().size(), userId);

        // 8. Mark idempotency key as completed
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            idempotencyService.markCompleted(idempotencyKey, entry.getId().toString());
        }

        return mapToResponse(entry);
    }

    /**
     * Retrieves a paginated list of transactions for a user.
     *
     * @param userId the authenticated user's UUID
     * @param page   zero-based page number
     * @param size   page size
     * @return page of transaction responses
     */
    @Transactional(readOnly = true)
    public Page<TransactionResponse> getTransactions(UUID userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return journalEntryRepository
                .findAllByUserIdOrderByEntryDateDescCreatedAtDesc(userId, pageable)
                .map(this::mapToResponse);
    }

    /**
     * Retrieves a single transaction by ID.
     *
     * @param userId the authenticated user's UUID
     * @param entryId the journal entry UUID
     * @return the transaction response
     */
    @Transactional(readOnly = true)
    public TransactionResponse getTransaction(UUID userId, UUID entryId) {
        JournalEntry entry = journalEntryRepository.findByIdAndUserId(entryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("JournalEntry", "id", entryId));
        return mapToResponse(entry);
    }

    private TransactionResponse mapToResponse(JournalEntry entry) {
        var lineResponses = entry.getLines().stream()
                .map(line -> new TransactionResponse.LineItemResponse(
                        line.getId(),
                        line.getAccount().getId(),
                        line.getAccount().getName(),
                        line.getAccount().getAccountType().name(),
                        line.getAmount(),
                        CurrencyUtils.formatINR(line.getAmount().abs())
                ))
                .toList();

        return new TransactionResponse(
                entry.getId(),
                entry.getDescription(),
                entry.getEntryDate(),
                entry.getCategory() != null ? entry.getCategory().getName() : null,
                entry.getCategory() != null ? entry.getCategory().getId() : null,
                entry.getCreatedAt(),
                lineResponses
        );
    }
}
