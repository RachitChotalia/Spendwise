package com.spendwise.service;

import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.dto.BudgetStatusDto;
import com.spendwise.model.dto.UpsertBudgetRequest;
import com.spendwise.model.entity.Budget;
import com.spendwise.model.entity.Category;
import com.spendwise.model.entity.User;
import com.spendwise.repository.BudgetRepository;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.JournalEntryRepository;
import com.spendwise.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BudgetServiceTest {

    @Mock
    private BudgetRepository budgetRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private JournalEntryRepository journalEntryRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private BudgetService budgetService;

    private UUID userId;
    private User user;
    private Category foodCat;
    private Category travelCat;
    private Category shoppingCat;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        user = User.builder().id(userId).email("budget@spendwise.dev").fullName("Budget User").password("hash").build();
        foodCat = Category.builder().id(UUID.randomUUID()).user(user).name("Food").icon("utensils").color("#FF6B6B").archived(false).build();
        travelCat = Category.builder().id(UUID.randomUUID()).user(user).name("Travel").icon("map-pin").color("#BB8FCE").archived(false).build();
        shoppingCat = Category.builder().id(UUID.randomUUID()).user(user).name("Shopping").icon("shopping-bag").color("#45B7D1").archived(false).build();
    }

    @Test
    void getBudgetsForMonth_computesHealthyWarningAndExceededStatuses() {
        Budget foodBudget = Budget.builder().id(UUID.randomUUID()).user(user).category(foodCat)
                .monthlyLimit(new BigDecimal("1000.00")).alertThresholdPct(80).build();
        Budget travelBudget = Budget.builder().id(UUID.randomUUID()).user(user).category(travelCat)
                .monthlyLimit(new BigDecimal("1000.00")).alertThresholdPct(80).build();
        Budget shoppingBudget = Budget.builder().id(UUID.randomUUID()).user(user).category(shoppingCat)
                .monthlyLimit(new BigDecimal("1000.00")).alertThresholdPct(80).build();

        when(budgetRepository.findAllByUserIdOrderByCreatedAtDesc(userId))
                .thenReturn(List.of(foodBudget, travelBudget, shoppingBudget));
        when(journalEntryRepository.findCategorySpendForPeriod(eq(userId), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(
                        new Object[]{foodCat.getId(), new BigDecimal("1250.00")},
                        new Object[]{travelCat.getId(), new BigDecimal("850.00")},
                        new Object[]{shoppingCat.getId(), new BigDecimal("400.00")}
                ));

        List<BudgetStatusDto> results = budgetService.getBudgetsForMonth(userId, 2026, 11);

        assertThat(results).hasSize(3);
        // Sorted by percentUsed descending
        assertThat(results.get(0).categoryName()).isEqualTo("Food");
        assertThat(results.get(0).status()).isEqualTo("EXCEEDED");
        assertThat(results.get(0).percentUsed()).isEqualTo(125.0);

        assertThat(results.get(1).categoryName()).isEqualTo("Travel");
        assertThat(results.get(1).status()).isEqualTo("WARNING");
        assertThat(results.get(1).percentUsed()).isEqualTo(85.0);

        assertThat(results.get(2).categoryName()).isEqualTo("Shopping");
        assertThat(results.get(2).status()).isEqualTo("HEALTHY");
        assertThat(results.get(2).remaining()).isEqualByComparingTo("600.00");
    }

    @Test
    void upsertBudget_missingCategory_throwsResourceNotFound() {
        UUID missingCatId = UUID.randomUUID();
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(categoryRepository.findByIdAndUserIdAndArchivedFalse(missingCatId, userId))
                .thenReturn(Optional.empty());

        UpsertBudgetRequest req = new UpsertBudgetRequest(missingCatId, new BigDecimal("5000.00"), 80);

        assertThatThrownBy(() -> budgetService.upsertBudget(userId, req))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
