package com.spendwise.controller;

import com.spendwise.model.dto.TransactionRequest;
import com.spendwise.model.dto.TransactionResponse;
import com.spendwise.model.dto.TransferRequest;
import com.spendwise.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.UUID;

/**
 * Transaction endpoints.
 * All mutations support an Idempotency-Key header and preserve double-entry immutability.
 */
@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(
            @AuthenticationPrincipal UUID userId,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @Valid @RequestBody TransactionRequest request) {

        TransactionResponse response = transactionService.createTransaction(
                userId, request, idempotencyKey);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Transfer funds between two accounts belonging to the user.
     */
    @PostMapping("/transfer")
    public ResponseEntity<TransactionResponse> transferFunds(
            @AuthenticationPrincipal UUID userId,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @Valid @RequestBody TransferRequest request) {

        TransactionResponse response = transactionService.transferFunds(userId, request, idempotencyKey);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * List transactions for the authenticated user (paginated & filterable).
     */
    @GetMapping
    public ResponseEntity<Page<TransactionResponse>> listTransactions(
            @AuthenticationPrincipal UUID userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "false") boolean includeReversed) {

        Page<TransactionResponse> transactions = transactionService.getTransactions(
                userId, page, size, categoryId, type, startDate, endDate, includeReversed);
        return ResponseEntity.ok(transactions);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransaction(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID id) {

        TransactionResponse response = transactionService.getTransaction(userId, id);
        return ResponseEntity.ok(response);
    }

    /**
     * Remove (void) a transaction by creating an immutable contra-entry reversal.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<TransactionResponse> reverseTransaction(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID id,
            @RequestParam(required = false) String reason) {

        TransactionResponse reversal = transactionService.reverseTransaction(userId, id, reason);
        return ResponseEntity.ok(reversal);
    }
}
