package com.spendwise.model.dto;

import java.util.UUID;

/**
 * Auth response returned after successful login or registration.
 */
public record AuthResponse(
        UUID userId,
        String email,
        String fullName,
        String token,
        String message
) {}
