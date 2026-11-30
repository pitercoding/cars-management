package com.cars.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * The public demo account, meant for people who only want to try the application.
 * It is enabled by setting DEMO_PASSWORD (DEMO_USERNAME defaults to "demo"), which keeps
 * it off in any environment that does not ask for it. Its password cannot be changed
 * through the API, so a visitor cannot lock the others out.
 */
@Component
public class DemoAccount {

    private final String username;
    private final String password;

    public DemoAccount(@Value("${DEMO_USERNAME:demo}") String username,
                       @Value("${DEMO_PASSWORD:}") String password) {
        this.username = username == null ? "" : username.trim();
        this.password = password == null ? "" : password;
    }

    public boolean isEnabled() {
        return !username.isBlank() && !password.isBlank();
    }

    public String getUsername() {
        return username;
    }

    public String getPassword() {
        return password;
    }

    /** True when the given username is the demo account and the demo account is enabled. */
    public boolean isDemoUser(String candidate) {
        return isEnabled() && username.equals(candidate);
    }
}
