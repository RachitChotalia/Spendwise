package com.spendwise.service;

import com.spendwise.exception.DuplicateRequestException;
import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.exception.UnbalancedEntryException;
import com.spendwise.model.dto.TransactionRequest;
import com.spendwise.model.dto.TransactionResponse;
import com.spendwise.model.dto.TransferRequest;
import com.spendwise.model.entity.*;
import com.spendwise.repository.*;
import com.spendwise.util.CurrencyUtils;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

/**
 * Core transaction service.
 * Creates and reverses double-entry journal entries with idempotency protection.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionService {

    private final JournalEntryRepository journalEntryRepository;
    private final JournalReversalRepository journalReversalRepository;
    private final AccountRepository accountRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final IdempotencyService idempotencyService;

    @Transactional
    public TransactionResponse createTransaction(UUID userId, TransactionRequest request, String idempotencyKey) {
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            if (!idempotencyService.tryAcquire(idempotencyKey)) {
                String status = idempotencyService.getStatus(idempotencyKey);
                if (status != null && status.startsWith("COMPLETED:")) {
                    String existingId = status.substring("COMPLETED:".length());
                    JournalEntry existing = journalEntryRepository.findById(UUID.fromString(existingId))
                            .orElseThrow(() -> new ResourceNotFoundException("JournalEntry", "id", existingId));
                    return mapToResponse(existing, Map.of(), Map.of());
                }
                throw new DuplicateRequestException(
                        "Request with idempotency key '" + idempotencyKey + "' is already being processed");
            }
        }

        BigDecimal sum = request.lines().stream()
                .map(TransactionRequest.LineItem::amount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (sum.compareTo(BigDecimal.ZERO) != 0) {
            throw new UnbalancedEntryException(
                    "Journal entry lines must sum to zero, but sum is: " + sum);
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Category category = null;
        if (request.categoryId() != null) {
            category = categoryRepository.findByIdAndUserIdAndArchivedFalse(request.categoryId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.categoryId()));
        }

        JournalEntry entry = JournalEntry.builder()
                .user(user)
                .idempotencyKey(idempotencyKey)
                .description(request.description())
                .entryDate(request.entryDate() != null ? request.entryDate() : LocalDate.now())
                .category(category)
                .build();

        Set<UUID> requestedAccountIds = new LinkedHashSet<>();
        for (TransactionRequest.LineItem lineItem : request.lines()) {
            requestedAccountIds.add(lineItem.accountId());
        }

        Map<UUID, Account> accountsById = new HashMap<>();
        for (Account account : accountRepository.findAllById(requestedAccountIds)) {
            if (!account.getUser().getId().equals(userId)) {
                throw new IllegalArgumentException("Account " + account.getId() + " does not belong to user");
            }
            accountsById.put(account.getId(), account);
        }

        for (TransactionRequest.LineItem lineItem : request.lines()) {
            Account account = accountsById.get(lineItem.accountId());
            if (account == null) {
                throw new ResourceNotFoundException("Account", "id", lineItem.accountId());
            }

            JournalLine line = JournalLine.builder()
                    .account(account)
                    .amount(lineItem.amount())
                    .build();

            entry.addLine(line);
        }

        entry = journalEntryRepository.save(entry);
        log.info("Created journal entry {} with {} lines for user {}",
                entry.getId(), entry.getLines().size(), userId);

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            idempotencyService.markCompleted(idempotencyKey, entry.getId().toString());
        }

        return mapToResponse(entry, Map.of(), Map.of());
    }

    /**
     * Transfers funds between two user accounts using a balanced double-entry posting.
     */
    @Transactional
    public TransactionResponse transferFunds(UUID userId, TransferRequest request, String idempotencyKey) {
        if (request.fromAccountId().equals(request.toAccountId())) {
            throw new IllegalArgumentException("Source and destination accounts must be different");
        }

        Account fromAccount = accountRepository.findById(request.fromAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", request.fromAccountId()));
        Account toAccount = accountRepository.findById(request.toAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", request.toAccountId()));

        if (!fromAccount.getUser().getId().equals(userId) || !toAccount.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Accounts must belong to the authenticated user");
        }

        String desc = (request.description() != null && !request.description().isBlank())
                ? request.description()
                : "Transfer: " + fromAccount.getName() + " → " + toAccount.getName();

        TransactionRequest txRequest = new TransactionRequest(
                desc,
                request.entryDate() != null ? request.entryDate() : LocalDate.now(),
                null,
                List.of(
                        new TransactionRequest.LineItem(toAccount.getId(), request.amount()),
                        new TransactionRequest.LineItem(fromAccount.getId(), request.amount().negate())
                )
        );

        return createTransaction(userId, txRequest, idempotencyKey);
    }

    /**
     * Reverses (voids) an immutable transaction by creating an offsetting contra-entry
     * with negated line amounts and recording the reversal pair.
     */
    @Transactional
    public TransactionResponse reverseTransaction(UUID userId, UUID entryId, String reason) {
        JournalEntry original = journalEntryRepository.findByIdAndUserId(entryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("JournalEntry", "id", entryId));

        if (journalReversalRepository.existsByOriginalEntryId(entryId)) {
            throw new IllegalArgumentException("Transaction has already been reversed");
        }
        if (journalReversalRepository.existsByReversalEntryId(entryId)) {
            throw new IllegalArgumentException("Reversal entries cannot themselves be reversed");
        }

        String rawDesc = "[Reversed] " + original.getDescription();
        String reversalDesc = rawDesc.length() > 500 ? rawDesc.substring(0, 500) : rawDesc;

        JournalEntry reversal = JournalEntry.builder()
                .user(original.getUser())
                .idempotencyKey("rev:" + entryId)
                .description(reversalDesc)
                .entryDate(original.getEntryDate())
                .category(original.getCategory())
                .build();

        for (JournalLine line : original.getLines()) {
            reversal.addLine(JournalLine.builder()
                    .account(line.getAccount())
                    .amount(line.getAmount().negate())
                    .build());
        }

        reversal = journalEntryRepository.save(reversal);

        JournalReversal record = JournalReversal.builder()
                .user(original.getUser())
                .originalEntry(original)
                .reversalEntry(reversal)
                .reason(reason != null && !reason.isBlank() ? reason : "Removed by user")
                .build();
        journalReversalRepository.save(record);

        log.info("Reversed journal entry {} via contra-entry {} for user {}",
                entryId, reversal.getId(), userId);

        Map<UUID, UUID> reversedMap = Map.of(original.getId(), reversal.getId());
        Map<UUID, UUID> reversalOfMap = Map.of(reversal.getId(), original.getId());
        return mapToResponse(reversal, reversedMap, reversalOfMap);
    }

    @Transactional(readOnly = true)
    public Page<TransactionResponse> getTransactions(
            UUID userId,
            int page,
            int size,
            String categoryId,
            String type,
            LocalDate startDate,
            LocalDate endDate,
            boolean includeReversed) {

        Pageable pageable = PageRequest.of(
                page, size,
                Sort.by(Sort.Direction.DESC, "entryDate").and(Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        Specification<JournalEntry> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (!includeReversed) {
                Subquery<UUID> revSub = query.subquery(UUID.class);
                Root<JournalReversal> jr = revSub.from(JournalReversal.class);
                revSub.select(jr.get("id"));
                revSub.where(cb.or(
                        cb.equal(jr.get("originalEntry").get("id"), root.get("id")),
                        cb.equal(jr.get("reversalEntry").get("id"), root.get("id"))
                ));
                predicates.add(cb.not(cb.exists(revSub)));
            }

            if (categoryId != null && !categoryId.isBlank() && !"ALL".equalsIgnoreCase(categoryId)) {
                try {
                    UUID catUuid = UUID.fromString(categoryId);
                    predicates.add(cb.equal(root.get("category").get("id"), catUuid));
                } catch (IllegalArgumentException ignored) {
                    // Ignore non-UUID filter values safely
                }
            }

            if (startDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("entryDate"), startDate));
            }
            if (endDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("entryDate"), endDate));
            }

            if (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type)) {
                String normalizedType = type.toUpperCase();
                if ("INCOME".equals(normalizedType) || "EXPENSE".equals(normalizedType)) {
                    Subquery<UUID> typeSub = query.subquery(UUID.class);
                    Root<JournalLine> jl = typeSub.from(JournalLine.class);
                    typeSub.select(jl.get("id"));
                    typeSub.where(
                            cb.equal(jl.get("journalEntry").get("id"), root.get("id")),
                            cb.equal(jl.get("account").get("accountType"), AccountType.valueOf(normalizedType))
                    );
                    predicates.add(cb.exists(typeSub));
                } else if ("TRANSFER".equals(normalizedType)) {
                    Subquery<UUID> ieSub = query.subquery(UUID.class);
                    Root<JournalLine> jl = ieSub.from(JournalLine.class);
                    ieSub.select(jl.get("id"));
                    ieSub.where(
                            cb.equal(jl.get("journalEntry").get("id"), root.get("id")),
                            jl.get("account").get("accountType").in(AccountType.INCOME, AccountType.EXPENSE)
                    );
                    predicates.add(cb.not(cb.exists(ieSub)));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        List<JournalReversal> reversals = journalReversalRepository.findAllByUserId(userId);
        Map<UUID, UUID> reversedMap = new HashMap<>();
        Map<UUID, UUID> reversalOfMap = new HashMap<>();
        for (JournalReversal jr : reversals) {
            reversedMap.put(jr.getOriginalEntry().getId(), jr.getReversalEntry().getId());
            reversalOfMap.put(jr.getReversalEntry().getId(), jr.getOriginalEntry().getId());
        }

        return journalEntryRepository.findAll(spec, pageable)
                .map(entry -> mapToResponse(entry, reversedMap, reversalOfMap));
    }

    @Transactional(readOnly = true)
    public TransactionResponse getTransaction(UUID userId, UUID entryId) {
        JournalEntry entry = journalEntryRepository.findByIdAndUserId(entryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("JournalEntry", "id", entryId));

        Map<UUID, UUID> reversedMap = new HashMap<>();
        Map<UUID, UUID> reversalOfMap = new HashMap<>();
        journalReversalRepository.findByOriginalEntryId(entryId)
                .ifPresent(jr -> reversedMap.put(entryId, jr.getReversalEntry().getId()));
        if (journalReversalRepository.existsByReversalEntryId(entryId)) {
            journalReversalRepository.findAllByUserId(userId).stream()
                    .filter(jr -> jr.getReversalEntry().getId().equals(entryId))
                    .findFirst()
                    .ifPresent(jr -> reversalOfMap.put(entryId, jr.getOriginalEntry().getId()));
        }

        return mapToResponse(entry, reversedMap, reversalOfMap);
    }

    private TransactionResponse mapToResponse(
            JournalEntry entry,
            Map<UUID, UUID> reversedMap,
            Map<UUID, UUID> reversalOfMap) {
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

        boolean isReversed = reversedMap.containsKey(entry.getId());
        boolean isReversal = reversalOfMap.containsKey(entry.getId());
        UUID linkedId = isReversed ? reversedMap.get(entry.getId()) : reversalOfMap.get(entry.getId());

        return new TransactionResponse(
                entry.getId(),
                entry.getDescription(),
                entry.getEntryDate(),
                entry.getCategory() != null ? entry.getCategory().getName() : null,
                entry.getCategory() != null ? entry.getCategory().getId() : null,
                entry.getCreatedAt(),
                isReversed,
                isReversal,
                linkedId,
                lineResponses
        );
    }
}
