package com.cars.backend.exception;

/**
 * Thrown when an operation conflicts with the current state of the data
 * (for example deleting a record that is still in use). Mapped to HTTP 409.
 */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
