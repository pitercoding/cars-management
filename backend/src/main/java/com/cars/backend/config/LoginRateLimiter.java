package com.cars.backend.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Remembers the recent failed logins of each client and tells when a client has made
 * too many of them, so a password cannot be guessed by trying again and again.
 *
 * It is a sliding window kept in memory: simple, and enough for a single instance.
 * (A second instance would have its own counters, and a restart clears them.)
 */
@Component
public class LoginRateLimiter {

    private static final int CLEANUP_THRESHOLD = 1000;

    private final int maxFailures;
    private final Duration window;
    private final Clock clock;
    private final Map<String, Deque<Long>> failures = new ConcurrentHashMap<>();

    @Autowired
    public LoginRateLimiter(@Value("${app.login-rate-limit.max-failures:5}") int maxFailures,
                            @Value("${app.login-rate-limit.window-seconds:60}") long windowSeconds) {
        this(maxFailures, Duration.ofSeconds(windowSeconds), Clock.systemUTC());
    }

    LoginRateLimiter(int maxFailures, Duration window, Clock clock) {
        this.maxFailures = maxFailures;
        this.window = window;
        this.clock = clock;
    }

    /** True when the client already failed {@code maxFailures} times within the window. */
    public boolean isBlocked(String client) {
        Deque<Long> attempts = failures.get(client);
        if (attempts == null) {
            return false;
        }
        synchronized (attempts) {
            discardExpired(attempts);
            return attempts.size() >= maxFailures;
        }
    }

    /** Seconds until the oldest failure leaves the window (at least 1). */
    public long retryAfterSeconds(String client) {
        Deque<Long> attempts = failures.get(client);
        if (attempts == null) {
            return 1;
        }
        synchronized (attempts) {
            discardExpired(attempts);
            if (attempts.isEmpty()) {
                return 1;
            }
            long millis = attempts.peekFirst() + window.toMillis() - clock.millis();
            return Math.max(1, (millis + 999) / 1000);
        }
    }

    public void recordFailure(String client) {
        if (failures.size() > CLEANUP_THRESHOLD) {
            failures.entrySet().removeIf(entry -> isExpired(entry.getValue()));
        }
        Deque<Long> attempts = failures.computeIfAbsent(client, key -> new ArrayDeque<>());
        synchronized (attempts) {
            discardExpired(attempts);
            attempts.addLast(clock.millis());
        }
    }

    /** A successful login clears the failures of that client. */
    public void reset(String client) {
        failures.remove(client);
    }

    /** Forgets everybody. Meant for tests. */
    public void clear() {
        failures.clear();
    }

    private boolean isExpired(Deque<Long> attempts) {
        synchronized (attempts) {
            discardExpired(attempts);
            return attempts.isEmpty();
        }
    }

    private void discardExpired(Deque<Long> attempts) {
        long limit = clock.millis() - window.toMillis();
        while (!attempts.isEmpty() && attempts.peekFirst() <= limit) {
            attempts.removeFirst();
        }
    }
}
