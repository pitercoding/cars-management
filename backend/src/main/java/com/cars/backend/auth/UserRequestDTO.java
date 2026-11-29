package com.cars.backend.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Request body for creating a user. Only the fields listed here can be
 * set by the caller; the role is restricted to the known roles.
 */
@Getter
@Setter
public class UserRequestDTO {

    @NotBlank(message = "Full name is required!")
    @Size(max = 255, message = "Full name must have at most 255 characters!")
    private String fullName;

    @NotBlank(message = "Username is required!")
    @Size(max = 255, message = "Username must have at most 255 characters!")
    private String username;

    // BCrypt only uses the first 72 bytes, so longer passwords are rejected.
    @NotBlank(message = "Password is required!")
    @Size(min = 4, max = 72, message = "Password must have between 4 and 72 characters!")
    private String password;

    @NotBlank(message = "Role is required!")
    @Pattern(regexp = UserRoles.PATTERN, message = "Role must be ROLE_ADMIN or ROLE_STANDARD_USER!")
    private String role;
}
