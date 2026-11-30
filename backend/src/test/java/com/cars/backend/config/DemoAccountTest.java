package com.cars.backend.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DemoAccountTest {

    @Test
    void isOffUnlessAPasswordIsConfigured() {
        DemoAccount account = new DemoAccount("demo", "");

        assertFalse(account.isEnabled());
        assertFalse(account.isDemoUser("demo"));
    }

    @Test
    void isOffWhenTheUsernameIsBlank() {
        assertFalse(new DemoAccount("  ", "demo-pass").isEnabled());
    }

    @Test
    void recognisesOnlyTheConfiguredUsername() {
        DemoAccount account = new DemoAccount("demo", "demo-pass");

        assertTrue(account.isEnabled());
        assertTrue(account.isDemoUser("demo"));
        assertFalse(account.isDemoUser("admin"));
        assertFalse(account.isDemoUser(null));
    }
}
