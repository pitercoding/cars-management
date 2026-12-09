package com.cars.backend.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.jspecify.annotations.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Protects POST /api/login from password guessing: after too many failed attempts from
 * the same address it answers 429 (without checking the password) until the window passes.
 * Only failed logins count, and a successful login clears them.
 */
@Component
public class LoginRateLimitFilter extends OncePerRequestFilter {

    private final LoginRateLimiter limiter;

    public LoginRateLimitFilter(LoginRateLimiter limiter) {
        this.limiter = limiter;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !("POST".equalsIgnoreCase(request.getMethod()) && "/api/login".equals(request.getRequestURI()));
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain) throws ServletException, IOException {
        // Behind a proxy this is the real client address only when the server is told to
        // trust the forwarded headers (server.forward-headers-strategy in the prod profile).
        String client = request.getRemoteAddr();

        if (limiter.isBlocked(client)) {
            response.setHeader("Retry-After", String.valueOf(limiter.retryAfterSeconds(client)));
            JsonErrorWriter.write(response, 429, "Too Many Requests",
                    "Too many failed login attempts. Please wait a minute and try again!");
            return;
        }

        filterChain.doFilter(request, response);

        if (response.getStatus() == HttpServletResponse.SC_UNAUTHORIZED) {
            limiter.recordFailure(client);
        } else if (response.getStatus() == HttpServletResponse.SC_OK) {
            limiter.reset(client);
        }
    }
}
