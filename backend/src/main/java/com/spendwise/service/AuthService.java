package com.spendwise.service;

import com.spendwise.exception.AuthenticationException;
import com.spendwise.model.dto.AuthResponse;
import com.spendwise.model.dto.LoginRequest;
import com.spendwise.model.dto.RegisterRequest;
import com.spendwise.model.entity.User;
import com.spendwise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Authentication service: handles user registration and login.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AccountService accountService;
    private final CategoryService categoryService;

    /**
     * Registers a new user, seeds default accounts and categories, and returns a JWT.
     *
     * @param request the registration request
     * @return authentication response with token
     * @throws IllegalArgumentException if the email is already taken
     */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email is already registered: " + request.email());
        }

        User user = User.builder()
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .fullName(request.fullName())
                .build();

        user = userRepository.save(user);
        log.info("Registered new user: {} ({})", user.getEmail(), user.getId());

        // Seed default accounts and categories for the new user
        accountService.seedDefaultAccounts(user.getId());
        categoryService.seedDefaultCategories(user.getId());

        String token = jwtService.generateToken(user.getId(), user.getEmail());

        return new AuthResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                token,
                "Registration successful"
        );
    }

    /**
     * Authenticates a user by email and password, returning a JWT on success.
     *
     * @param request the login request
     * @return authentication response with token
     * @throws AuthenticationException if credentials are invalid
     */
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new AuthenticationException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new AuthenticationException("Invalid email or password");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        log.info("User logged in: {}", user.getEmail());

        return new AuthResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                token,
                "Login successful"
        );
    }

    /**
     * Gets the current user by ID.
     */
    @Transactional(readOnly = true)
    public AuthResponse getCurrentUser(java.util.UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AuthenticationException("User not found"));

        return new AuthResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                null,
                "User retrieved"
        );
    }
}
