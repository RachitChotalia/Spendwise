package com.spendwise.service;

import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.entity.Category;
import com.spendwise.model.entity.User;
import com.spendwise.repository.BudgetRepository;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.JournalEntryRepository;
import com.spendwise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for managing spending / income categories.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final JournalEntryRepository journalEntryRepository;
    private final BudgetRepository budgetRepository;

    @Transactional(readOnly = true)
    public List<Category> getCategoriesForUser(UUID userId) {
        return categoryRepository.findAllByUserIdAndArchivedFalseOrderByNameAsc(userId);
    }

    @Transactional
    public void seedDefaultCategories(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        List<Category> defaults = List.of(
                buildCategory(user, "Food & Dining", "utensils", "#FF6B6B"),
                buildCategory(user, "Transportation", "car", "#4ECDC4"),
                buildCategory(user, "Shopping", "shopping-bag", "#45B7D1"),
                buildCategory(user, "Entertainment", "film", "#96CEB4"),
                buildCategory(user, "Utilities", "zap", "#FFEAA7"),
                buildCategory(user, "Healthcare", "heart", "#DDA0DD"),
                buildCategory(user, "Education", "book", "#98D8C8"),
                buildCategory(user, "Rent", "home", "#F7DC6F"),
                buildCategory(user, "Salary", "briefcase", "#82E0AA"),
                buildCategory(user, "Investments", "trending-up", "#85C1E9"),
                buildCategory(user, "Gifts", "gift", "#F0B27A"),
                buildCategory(user, "Travel", "map-pin", "#BB8FCE"),
                buildCategory(user, "Insurance", "shield", "#AED6F1"),
                buildCategory(user, "Personal Care", "smile", "#F5B7B1"),
                buildCategory(user, "Miscellaneous", "more-horizontal", "#D5DBDB")
        );

        categoryRepository.saveAll(defaults);
        log.info("Seeded {} default categories for user {}", defaults.size(), userId);
    }

    @Transactional
    public Category createCategory(UUID userId, String name, String icon, String color) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        String trimmed = name != null ? name.trim() : "";
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("Category name cannot be empty");
        }
        if (categoryRepository.existsByUserIdAndNameAndArchivedFalse(userId, trimmed)) {
            throw new IllegalArgumentException("Category already exists: " + trimmed);
        }

        Category category = Category.builder()
                .user(user)
                .name(trimmed)
                .icon(icon)
                .color(color)
                .archived(false)
                .build();

        return categoryRepository.save(category);
    }

    /**
     * Removes a category for the user.
     * Deletes any associated budgets. If immutable journal entries reference this category,
     * archives it softly to preserve ledger audit integrity; otherwise hard-deletes it.
     */
    @Transactional
    public void deleteCategory(UUID userId, UUID categoryId) {
        Category category = categoryRepository.findByIdAndUserIdAndArchivedFalse(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", categoryId));

        budgetRepository.deleteAllByCategoryId(categoryId);

        if (journalEntryRepository.existsByCategoryId(categoryId)) {
            category.setArchived(true);
            categoryRepository.save(category);
            log.info("Archived category {} ({}) for user {} because ledger entries reference it",
                    category.getName(), categoryId, userId);
        } else {
            categoryRepository.delete(category);
            log.info("Deleted unused category {} ({}) for user {}",
                    category.getName(), categoryId, userId);
        }
    }

    private Category buildCategory(User user, String name, String icon, String color) {
        return Category.builder()
                .user(user)
                .name(name)
                .icon(icon)
                .color(color)
                .archived(false)
                .build();
    }
}
