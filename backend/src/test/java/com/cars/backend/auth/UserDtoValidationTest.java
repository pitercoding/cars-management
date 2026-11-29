package com.cars.backend.auth;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class UserDtoValidationTest {

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    private UserRequestDTO validCreate() {
        UserRequestDTO dto = new UserRequestDTO();
        dto.setFullName("Jane Doe");
        dto.setUsername("jane");
        dto.setPassword("secret1");
        dto.setRole(UserRoles.STANDARD_USER);
        return dto;
    }

    @Test
    void validCreateRequestHasNoViolations() {
        assertTrue(validator.validate(validCreate()).isEmpty());
    }

    @Test
    void unknownRoleIsRejected() {
        UserRequestDTO dto = validCreate();
        dto.setRole("ROLE_SUPERUSER");

        assertFalse(validator.validate(dto).isEmpty());
    }

    @Test
    void passwordLongerThanBcryptLimitIsRejected() {
        UserRequestDTO dto = validCreate();
        dto.setPassword("x".repeat(73));

        assertFalse(validator.validate(dto).isEmpty());
    }

    @Test
    void updateAllowsEmptyOrMissingPasswordButNotShortOne() {
        UserUpdateRequestDTO dto = new UserUpdateRequestDTO();
        dto.setFullName("Jane Doe");
        dto.setUsername("jane");
        dto.setRole(UserRoles.ADMIN);

        dto.setPassword(null);
        assertTrue(validator.validate(dto).isEmpty());

        dto.setPassword("");
        assertTrue(validator.validate(dto).isEmpty());

        dto.setPassword("abc");
        assertFalse(validator.validate(dto).isEmpty());
    }
}
