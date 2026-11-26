package com.spendwise.service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.auth0.jwt.interfaces.JWTVerifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.UUID;

/**
 * Service for generating and validating JWT tokens.
 * Uses a symmetric HMAC-SHA256 key (dev-only; use asymmetric keys in production).
 */
@Service
public class JwtService {

    private final Algorithm algorithm;
    private final JWTVerifier verifier;
    private final long expirationMs;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs) {
        this.algorithm = Algorithm.HMAC256(secret);
        this.verifier = JWT.require(algorithm)
                .withIssuer("spendwise")
                .build();
        this.expirationMs = expirationMs;
    }

    /**
     * Generates a JWT for the given user.
     *
     * @param userId the user's UUID
     * @param email  the user's email (stored as a claim)
     * @return signed JWT string
     */
    public String generateToken(UUID userId, String email) {
        return JWT.create()
                .withIssuer("spendwise")
                .withSubject(userId.toString())
                .withClaim("email", email)
                .withIssuedAt(new Date())
                .withExpiresAt(new Date(System.currentTimeMillis() + expirationMs))
                .sign(algorithm);
    }

    /**
     * Validates a JWT and extracts the user ID from the subject claim.
     *
     * @param token the JWT string
     * @return the user UUID
     * @throws JWTVerificationException if the token is invalid or expired
     */
    public UUID validateTokenAndGetUserId(String token) {
        DecodedJWT decoded = verifier.verify(token);
        return UUID.fromString(decoded.getSubject());
    }

    /**
     * Extracts the email claim from a valid JWT.
     *
     * @param token the JWT string
     * @return the email address
     */
    public String getEmailFromToken(String token) {
        DecodedJWT decoded = verifier.verify(token);
        return decoded.getClaim("email").asString();
    }
}
