package com.spendwise.service;

import com.spendwise.exception.DuplicateRequestException;
import com.spendwise.exception.UnbalancedEntryException;
import com.spendwise.model.dto.TransactionRequest;
import com.spendwise.model.dto.TransactionResponse;
import com.spendwise.model.dto.TransferRequest;
import com.spendwise.model.entity.*;
import com.spendwise.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @Mock
    private JournalEntryRepository journalEntryRepository;
    @Mock
    private JournalReversalRepository journalReversalRepository;
    @Mock
    private AccountRepository accountRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private IdempotencyService idempotencyService;

    @InjectMocks
    private TransactionService transactionService;

    private UUID userId;
    private User user;
    private Account cashAccount;
    private Account expenseAccount;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        user = User.builder().id(userId).email("test@spendwise.dev").fullName("Test User").password("hash").build();
        cashAccount = Account.builder().id(UUID.randomUUID()).user(user).name("Cash").accountType(AccountType.ASSET).build();
        expenseAccount = Account.builder().id(UUID.randomUUID()).user(user).name("Food").accountType(AccountType.EXPENSE).build();
    }

    @Test
    void createTransaction_unbalancedLines_throwsBeforeSaving() {
        String key = UUID.randomUUID().toString();
        when(idempotencyService.tryAcquire(key)).thenReturn(true);

        TransactionRequest req = new TransactionRequest(
                "Broken Entry",
                LocalDate.now(),
                null,
                List.of(
                        new TransactionRequest.LineItem(expenseAccount.getId(), new BigDecimal("500.00")),
                        new TransactionRequest.LineItem(cashAccount.getId(), new BigDecimal("-400.00"))
                )
        );

        assertThatThrownBy(() -> transactionService.createTransaction(userId, req, key))
                .isInstanceOf(UnbalancedEntryException.class)
                .hasMessageContaining("sum to zero");

        verify(journalEntryRepository, never()).save(any());
    }

    @Test
    void createTransaction_duplicateInFlightKey_throwsConflict() {
        String key = "dup-key-1";
        when(idempotencyService.tryAcquire(key)).thenReturn(false);
        when(idempotencyService.getStatus(key)).thenReturn("PROCESSING");

        TransactionRequest req = new TransactionRequest(
                "Lunch",
                LocalDate.now(),
                null,
                List.of(
                        new TransactionRequest.LineItem(expenseAccount.getId(), new BigDecimal("250.00")),
                        new TransactionRequest.LineItem(cashAccount.getId(), new BigDecimal("-250.00"))
                )
        );

        assertThatThrownBy(() -> transactionService.createTransaction(userId, req, key))
                .isInstanceOf(DuplicateRequestException.class);

        verify(journalEntryRepository, never()).save(any());
    }

    @Test
    void createTransaction_completedIdempotencyKey_replaysExistingEntry() {
        String key = "done-key-1";
        UUID existingId = UUID.randomUUID();
        JournalEntry existing = JournalEntry.builder()
                .id(existingId)
                .user(user)
                .description("Coffee")
                .entryDate(LocalDate.now())
                .createdAt(Instant.now())
                .build();
        existing.addLine(JournalLine.builder().id(UUID.randomUUID()).account(expenseAccount).amount(new BigDecimal("150.00")).build());
        existing.addLine(JournalLine.builder().id(UUID.randomUUID()).account(cashAccount).amount(new BigDecimal("-150.00")).build());

        when(idempotencyService.tryAcquire(key)).thenReturn(false);
        when(idempotencyService.getStatus(key)).thenReturn("COMPLETED:" + existingId);
        when(journalEntryRepository.findById(existingId)).thenReturn(Optional.of(existing));

        TransactionRequest req = new TransactionRequest(
                "Coffee",
                LocalDate.now(),
                null,
                List.of(
                        new TransactionRequest.LineItem(expenseAccount.getId(), new BigDecimal("150.00")),
                        new TransactionRequest.LineItem(cashAccount.getId(), new BigDecimal("-150.00"))
                )
        );

        TransactionResponse res = transactionService.createTransaction(userId, req, key);

        assertThat(res.id()).isEqualTo(existingId);
        assertThat(res.description()).isEqualTo("Coffee");
        verify(journalEntryRepository, never()).save(any());
    }

    @Test
    void createTransaction_batchesAccountLookupsAndMarksCompleted() {
        String key = UUID.randomUUID().toString();
        when(idempotencyService.tryAcquire(key)).thenReturn(true);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(accountRepository.findAllById(any())).thenReturn(List.of(expenseAccount, cashAccount));
        when(journalEntryRepository.save(any(JournalEntry.class))).thenAnswer(inv -> {
            JournalEntry entry = inv.getArgument(0);
            entry.setId(UUID.randomUUID());
            entry.setCreatedAt(Instant.now());
            return entry;
        });

        TransactionRequest req = new TransactionRequest(
                "Groceries",
                LocalDate.now(),
                null,
                List.of(
                        new TransactionRequest.LineItem(expenseAccount.getId(), new BigDecimal("750.00")),
                        new TransactionRequest.LineItem(cashAccount.getId(), new BigDecimal("-750.00"))
                )
        );

        TransactionResponse res = transactionService.createTransaction(userId, req, key);

        assertThat(res.lines()).hasSize(2);
        verify(accountRepository, times(1)).findAllById(any());
        verify(accountRepository, never()).findById(any());
        verify(idempotencyService).markCompleted(key, res.id().toString());
    }

    @Test
    void reverseTransaction_negatesLinesAndLinksReversal() {
        UUID originalId = UUID.randomUUID();
        JournalEntry original = JournalEntry.builder()
                .id(originalId)
                .user(user)
                .description("Dinner")
                .entryDate(LocalDate.of(2026, 12, 10))
                .build();
        original.addLine(JournalLine.builder().account(expenseAccount).amount(new BigDecimal("1200.00")).build());
        original.addLine(JournalLine.builder().account(cashAccount).amount(new BigDecimal("-1200.00")).build());

        when(journalEntryRepository.findByIdAndUserId(originalId, userId)).thenReturn(Optional.of(original));
        when(journalReversalRepository.existsByOriginalEntryId(originalId)).thenReturn(false);
        when(journalReversalRepository.existsByReversalEntryId(originalId)).thenReturn(false);
        when(journalEntryRepository.save(any(JournalEntry.class))).thenAnswer(inv -> {
            JournalEntry rev = inv.getArgument(0);
            rev.setId(UUID.randomUUID());
            rev.setCreatedAt(Instant.now());
            return rev;
        });

        TransactionResponse reversal = transactionService.reverseTransaction(userId, originalId, "Entered twice");

        assertThat(reversal.reversal()).isTrue();
        assertThat(reversal.linkedEntryId()).isEqualTo(originalId);
        assertThat(reversal.description()).isEqualTo("[Reversed] Dinner");

        ArgumentCaptor<JournalReversal> captor = ArgumentCaptor.forClass(JournalReversal.class);
        verify(journalReversalRepository).save(captor.capture());
        BigDecimal reversalSum = captor.getValue().getReversalEntry().getLines().stream()
                .map(JournalLine::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        assertThat(reversalSum).isEqualByComparingTo(BigDecimal.ZERO);
    }

    @Test
    void transferFunds_sameSourceAndDestination_throwsIllegalArgument() {
        TransferRequest req = new TransferRequest(
                cashAccount.getId(),
                cashAccount.getId(),
                new BigDecimal("500.00"),
                "Self transfer",
                LocalDate.now()
        );

        assertThatThrownBy(() -> transactionService.transferFunds(userId, req, null))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("must be different");
    }
}
