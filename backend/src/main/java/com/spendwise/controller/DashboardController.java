package com.spendwise.controller;

import com.spendwise.model.dto.AccountBalanceDto;
import com.spendwise.model.dto.CategoryBreakdownDto;
import com.spendwise.model.dto.DashboardSummaryDto;
import com.spendwise.model.dto.MonthlyTrendDto;
import com.spendwise.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Dashboard endpoints for aggregated financial data.
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    /**
     * Monthly summary: total income, total expense, net savings.
     * Defaults to current month if year/month are not provided.
     */
    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDto> getMonthlySummary(
            @AuthenticationPrincipal UUID userId,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {

        LocalDate now = LocalDate.now();
        int y = year != null ? year : now.getYear();
        int m = month != null ? month : now.getMonthValue();

        return ResponseEntity.ok(dashboardService.getMonthlySummary(userId, y, m));
    }

    /**
     * Category-level expense breakdown for a given month.
     */
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryBreakdownDto>> getCategoryBreakdown(
            @AuthenticationPrincipal UUID userId,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {

        LocalDate now = LocalDate.now();
        int y = year != null ? year : now.getYear();
        int m = month != null ? month : now.getMonthValue();

        return ResponseEntity.ok(dashboardService.getCategoryBreakdown(userId, y, m));
    }

    /**
     * Monthly income/expense trend for the last N months.
     */
    @GetMapping("/trend")
    public ResponseEntity<List<MonthlyTrendDto>> getSpendingTrend(
            @AuthenticationPrincipal UUID userId,
            @RequestParam(defaultValue = "6") int months) {

        return ResponseEntity.ok(dashboardService.getSpendingTrend(userId, months));
    }

    /**
     * Balance for every account belonging to the user.
     */
    @GetMapping("/balances")
    public ResponseEntity<List<AccountBalanceDto>> getAccountBalances(
            @AuthenticationPrincipal UUID userId) {

        return ResponseEntity.ok(dashboardService.getAccountBalances(userId));
    }
}
