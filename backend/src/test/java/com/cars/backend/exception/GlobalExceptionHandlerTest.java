package com.cars.backend.exception;

import com.cars.backend.dto.ErrorResponse;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void accessDeniedReturns403NotGeneric500() {
        ResponseEntity<ErrorResponse> response =
                handler.handleAccessDenied(new AccessDeniedException("denied"));

        assertEquals(HttpStatus.FORBIDDEN, response.getStatusCode());
        assertEquals(403, response.getBody().getStatus());
    }

    @Test
    void dataIntegrityViolationReturns409() {
        ResponseEntity<ErrorResponse> response =
                handler.handleDataIntegrity(new DataIntegrityViolationException("duplicate key"));

        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
        assertEquals(409, response.getBody().getStatus());
    }

    @Test
    void carDeletionReturnsErrorResponseBody() {
        ResponseEntity<ErrorResponse> response =
                handler.handleCarDeletionException(new CarDeletionException("owner"));

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("This car cannot be deleted because it has related data: owner",
                response.getBody().getMessage());
    }

    @Test
    void conflictExceptionReturns409WithItsMessage() {
        ResponseEntity<ErrorResponse> response =
                handler.handleConflict(new ConflictException("still in use"));

        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
        assertEquals("still in use", response.getBody().getMessage());
    }

    @Test
    void unknownExceptionStillReturns500() {
        ResponseEntity<ErrorResponse> response = handler.handleGeneric(new RuntimeException("boom"));

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
    }
}
