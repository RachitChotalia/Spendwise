package com.spendwise.service;

import com.spendwise.exception.ResourceNotFoundException;
import com.spendwise.model.entity.Category;
import com.spendwise.model.entity.User;
import com.spendwise.repository.CategoryRepository;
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

    /**
     * Returns all categories for the given user.
     *
     * @param userId the owner's UUID
     * @return list of categories ordered by name
     */
    @Transactional(readOnly = true)
    public List<Category> getCategoriesForUser(UUID userId) {
        return categoryRepository.findAllByUserIdOrderByNameAsc(userId);
    }

    /**
     * Seeds default categories for a newly registered user.
     *
     * @param userId the new user's UUID
     */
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

    /**
     * Creates a custom category for a user.
     *
     * @param userId the owner's UUID
     * @param name   category name
     * @param icon   optional icon identifier
     * @param color  optional hex color code
     * @return the created category
     */
    @Transactional
    public Category createCategory(UUID userId, String name, String icon, String color) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (categoryRepository.existsByUserIdAndName(userId, name)) {
            throw new IllegalArgumentException("Category already exists: " + name);
        }

        Category category = Category.builder()
                .user(user)
                .name(name)
                .icon(icon)
                .color(color)
                .build();

        return categoryRepository.save(category);
    }

    private Category buildCategory(User user, String name, String icon, String color) {
        return Category.builder()
                .user(user)
                .name(name)
                .icon(icon)
                .color(color)
                .build();
    }
}
