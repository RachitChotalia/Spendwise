package com.spendwise.controller;

import com.spendwise.model.entity.Category;
import com.spendwise.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Category management endpoints.
 */
@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<List<CategoryDto>> listCategories(
            @AuthenticationPrincipal UUID userId) {

        List<CategoryDto> dtos = categoryService.getCategoriesForUser(userId).stream()
                .map(CategoryController::toDto)
                .toList();

        return ResponseEntity.ok(dtos);
    }

    @PostMapping
    public ResponseEntity<CategoryDto> createCategory(
            @AuthenticationPrincipal UUID userId,
            @RequestBody CreateCategoryRequest request) {

        Category category = categoryService.createCategory(
                userId, request.name(), request.icon(), request.color());
        return ResponseEntity.status(HttpStatus.CREATED).body(toDto(category));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID id) {

        categoryService.deleteCategory(userId, id);
        return ResponseEntity.noContent().build();
    }

    private static CategoryDto toDto(Category c) {
        return new CategoryDto(
                c.getId(), c.getName(), c.getIcon(), c.getColor(),
                c.getParent() != null ? c.getParent().getId() : null
        );
    }

    record CategoryDto(UUID id, String name, String icon, String color, UUID parentId) {}

    record CreateCategoryRequest(String name, String icon, String color) {}
}
