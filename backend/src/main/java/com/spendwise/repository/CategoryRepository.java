package com.spendwise.repository;

import com.spendwise.model.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CategoryRepository extends JpaRepository<Category, UUID> {

    List<Category> findAllByUserIdAndArchivedFalseOrderByNameAsc(UUID userId);

    Optional<Category> findByIdAndUserIdAndArchivedFalse(UUID id, UUID userId);

    boolean existsByUserIdAndNameAndArchivedFalse(UUID userId, String name);
}
