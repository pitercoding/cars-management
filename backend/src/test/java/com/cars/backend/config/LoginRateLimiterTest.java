package com.cars.backend.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LoginRateLimiterTest {

    /** A clock the test can move forward. */
    private static class MovableClock extends Clock {
        private Instant now = Instant.parse("2026-01-01T00:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public ZoneOffset getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }

    private MovableClock clock;
    private LoginRateLimiter limiter;

    @BeforeEach
    void setUp() {
        clock = new MovableClock();
        limiter = new LoginRateLimiter(3, Duration.ofSeconds(60), clock);
    }

    @Test
    void aClientIsBlockedOnlyAfterTheMaximumNumberOfFailures() {
        limiter.recordFailure("a");
        limiter.recordFailure("a");
        assertFalse(limiter.isBlocked("a"));

        limiter.recordFailure("a");
        assertTrue(limiter.isBlocked("a"));
    }

    @Test
    void clientsAreCountedSeparately() {
        for (int i = 0; i < 3; i++) {
            limiter.recordFailure("a");
        }

        assertTrue(limiter.isBlocked("a"));
        assertFalse(limiter.isBlocked("b"));
    }

    @Test
    void failuresStopCountingOnceTheWindowHasPassed() {
        for (int i = 0; i < 3; i++) {
            limiter.recordFailure("a");
        }
        assertTrue(limiter.isBlocked("a"));

        clock.advance(Duration.ofSeconds(61));

        assertFalse(limiter.isBlocked("a"));
    }

    @Test
    void aSuccessfulLoginClearsTheFailures() {
        limiter.recordFailure("a");
        limiter.recordFailure("a");

        limiter.reset("a");
        limiter.recordFailure("a");

        assertFalse(limiter.isBlocked("a"));
    }

    @Test
    void retryAfterCountsDownToTheEndOfTheWindow() {
        for (int i = 0; i < 3; i++) {
            limiter.recordFailure("a");
        }
        assertEquals(60, limiter.retryAfterSeconds("a"));

        clock.advance(Duration.ofSeconds(45));

        assertEquals(15, limiter.retryAfterSeconds("a"));
    }

    @Test
    void anUnknownClientIsNotBlocked() {
        assertFalse(limiter.isBlocked("nobody"));
        assertEquals(1, limiter.retryAfterSeconds("nobody"));
    }
}
