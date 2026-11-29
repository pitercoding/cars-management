package com.cars.backend.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Returns a JSON 401 (same shape as ErrorResponse) when a request reaches a
 * protected endpoint without valid credentials. Without it, Spring Security
 * answers with an empty 403.
 */
@Component
public class RestAuthenticationEntryPoint implements AuthenticationEntryPoint {

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         AuthenticationException authException) throws IOException {
        JsonErrorWriter.write(response, HttpServletResponse.SC_UNAUTHORIZED,
                "Unauthorized", "Authentication is required or the token is invalid or expired!");
    }
}
