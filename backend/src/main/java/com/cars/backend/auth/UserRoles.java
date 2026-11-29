package com.cars.backend.auth;

/**
 * Roles accepted by the API. The role is stored as a plain string
 * (Spring Security authority), so this class only centralizes the values.
 */
public final class UserRoles {

    public static final String ADMIN = "ROLE_ADMIN";
    public static final String STANDARD_USER = "ROLE_STANDARD_USER";

    /** Regular expression used by Bean Validation to whitelist roles. */
    public static final String PATTERN = ADMIN + "|" + STANDARD_USER;

    private UserRoles() {
    }
}
