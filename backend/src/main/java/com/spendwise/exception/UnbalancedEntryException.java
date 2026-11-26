package com.spendwise.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Thrown when a journal entry's lines do not balance (sum ≠ 0).
 */
@ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)
public class UnbalancedEntryException extends RuntimeException {

    public UnbalancedEntryException(String message) {
        super(message);
    }
}
