package com.spendwise.controller;

import com.spendwise.model.dto.TransactionRequest;
import com.spendwise.model.dto.TransactionResponse;
import com.spendwise.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * Transaction endpoints.
 * All transactions require an Idempotency-Key header for safe retries.
 */
@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    /**
     * Create a new double-entry transaction.
     *
     * @param userId         injected from JWT SecurityContext
     * @param idempotencyKey client-supplied idempotency key header
     * @param request        the transaction request body
     * @return the created transaction
     */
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
     * List transactions for the authenticated user (paginated).
     */
    @GetMapping
    public ResponseEntity<Page<TransactionResponse>> listTransactions(
            @AuthenticationPrincipal UUID userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Page<TransactionResponse> transactions = transactionService.getTransactions(userId, page, size);
        return ResponseEntity.ok(transactions);
    }

    /**
     * Get a single transaction by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransaction(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID id) {

        TransactionResponse response = transactionService.getTransaction(userId, id);
        return ResponseEntity.ok(response);
    }
}
