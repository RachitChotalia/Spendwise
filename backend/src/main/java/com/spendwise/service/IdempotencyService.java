package com.spendwise.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.script.RedisScript;
import org.springframework.stereotype.Service;

import java.util.Collections;

/**
 * Redis-backed idempotency service.
 * Uses a Lua script for atomic check-and-set to prevent duplicate request processing.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class IdempotencyService {

    private static final long TTL_SECONDS = 86400L; // 24 hours
    private static final String PROCESSING = "PROCESSING";
    private static final String KEY_PREFIX = "idempotency:";

    private final RedisTemplate<String, String> redisTemplate;
    private final RedisScript<String> idempotencyScript;

    /**
     * Attempts to acquire an idempotency lock for the given key.
     * If the key doesn't exist, it is set with a 24-hour TTL and {@code true} is returned.
     * If the key already exists, {@code false} is returned (duplicate request).
     *
     * @param idempotencyKey the unique client-supplied key
     * @return true if this is the first request with this key; false if duplicate
     */
    public boolean tryAcquire(String idempotencyKey) {
        String fullKey = KEY_PREFIX + idempotencyKey;
        String result = redisTemplate.execute(
                idempotencyScript,
                Collections.singletonList(fullKey),
                String.valueOf(TTL_SECONDS),
                PROCESSING
        );
        boolean acquired = "OK".equals(result);
        if (!acquired) {
            log.info("Duplicate idempotency key detected: {}", idempotencyKey);
        }
        return acquired;
    }

    /**
     * Marks the idempotency key as completed with the resulting entity ID.
     *
     * @param idempotencyKey the unique key
     * @param resultId       the ID of the created resource
     */
    public void markCompleted(String idempotencyKey, String resultId) {
        String fullKey = KEY_PREFIX + idempotencyKey;
        redisTemplate.opsForValue().set(fullKey, "COMPLETED:" + resultId);
        // TTL was already set by the Lua script; let it expire naturally
    }

    /**
     * Retrieves the status/result associated with an idempotency key.
     *
     * @param idempotencyKey the unique key
     * @return the stored value, or null if the key has expired
     */
    public String getStatus(String idempotencyKey) {
        return redisTemplate.opsForValue().get(KEY_PREFIX + idempotencyKey);
    }
}
