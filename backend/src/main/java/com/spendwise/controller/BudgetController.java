package com.spendwise.controller;

import com.spendwise.model.dto.BudgetStatusDto;
import com.spendwise.model.dto.UpsertBudgetRequest;
import com.spendwise.service.BudgetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Monthly budget and spend alert endpoints.
 */
@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    public ResponseEntity<List<BudgetStatusDto>> listBudgets(
            @AuthenticationPrincipal UUID userId,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {

        LocalDate now = LocalDate.now();
        int y = year != null ? year : now.getYear();
        int m = month != null ? month : now.getMonthValue();

        return ResponseEntity.ok(budgetService.getBudgetsForMonth(userId, y, m));
    }

    @PostMapping
    public ResponseEntity<BudgetStatusDto> upsertBudget(
            @AuthenticationPrincipal UUID userId,
            @Valid @RequestBody UpsertBudgetRequest request) {

        BudgetStatusDto dto = budgetService.upsertBudget(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID id) {

        budgetService.deleteBudget(userId, id);
        return ResponseEntity.noContent().build();
    }
}
