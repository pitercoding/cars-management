package com.cars.backend.auth;

import io.swagger.v3.oas.annotations.media.Schema;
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

    @Schema(description = "Full name of the user", example = "Quase Nada")
    @NotBlank(message = "Full name is required!")
    @Size(max = 255, message = "Full name must have at most 255 characters!")
    private String fullName;

    @Schema(description = "Login name, unique", example = "quase.nada")
    @NotBlank(message = "Username is required!")
    @Size(max = 255, message = "Username must have at most 255 characters!")
    private String username;

    // BCrypt only uses the first 72 bytes, so longer passwords are rejected.
    @Schema(description = "Password, 4 to 72 characters", example = "secret-123")
    @NotBlank(message = "Password is required!")
    @Size(min = 4, max = 72, message = "Password must have between 4 and 72 characters!")
    private String password;

    @Schema(description = "ROLE_ADMIN or ROLE_STANDARD_USER", example = "ROLE_STANDARD_USER")
    @NotBlank(message = "Role is required!")
    @Pattern(regexp = UserRoles.PATTERN, message = "Role must be ROLE_ADMIN or ROLE_STANDARD_USER!")
    private String role;
}
