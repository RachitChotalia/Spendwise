package com.spendwise.controller;

import com.spendwise.model.entity.Account;
import com.spendwise.model.entity.AccountType;
import com.spendwise.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Account management endpoints.
 */
@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    /**
     * List all accounts for the authenticated user.
     */
    @GetMapping
    public ResponseEntity<List<AccountDto>> listAccounts(
            @AuthenticationPrincipal UUID userId,
            @RequestParam(required = false) AccountType type) {

        List<Account> accounts;
        if (type != null) {
            accounts = accountService.getAccountsByType(userId, type);
        } else {
            accounts = accountService.getAccountsForUser(userId);
        }

        List<AccountDto> dtos = accounts.stream()
                .map(AccountController::toDto)
                .toList();

        return ResponseEntity.ok(dtos);
    }

    /**
     * Create a new custom account.
     */
    @PostMapping
    public ResponseEntity<AccountDto> createAccount(
            @AuthenticationPrincipal UUID userId,
            @RequestBody CreateAccountRequest request) {

        Account account = accountService.createAccount(
                userId, request.name(), request.accountType());
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(account));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAccount(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID id) {

        accountService.deleteAccount(userId, id);
        return ResponseEntity.noContent().build();
    }

    private static AccountDto toDto(Account a) {
        return new AccountDto(
                a.getId(), a.getName(), a.getAccountType().name(),
                a.getCurrency(), a.getIsDefault()
        );
    }

    record AccountDto(UUID id, String name, String accountType, String currency, boolean isDefault) {}

    record CreateAccountRequest(String name, AccountType accountType) {}
}
