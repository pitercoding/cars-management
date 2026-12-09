package com.cars.backend.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Request body for updating a user. The password is optional: when it is
 * null or empty the current password is kept.
 */
@Getter
@Setter
public class UserUpdateRequestDTO {

    @Schema(description = "Full name of the user", example = "Quase Nada")
    @NotBlank(message = "Full name is required!")
    @Size(max = 255, message = "Full name must have at most 255 characters!")
    private String fullName;

    @Schema(description = "Login name, unique", example = "quase.nada")
    @NotBlank(message = "Username is required!")
    @Size(max = 255, message = "Username must have at most 255 characters!")
    private String username;

    @Schema(description = "New password, 4 to 72 characters. Leave empty to keep the current one")
    @Pattern(regexp = "|.{4,72}", message = "Password must have between 4 and 72 characters!")
    private String password;

    @Schema(description = "ROLE_ADMIN or ROLE_STANDARD_USER", example = "ROLE_STANDARD_USER")
    @NotBlank(message = "Role is required!")
    @Pattern(regexp = UserRoles.PATTERN, message = "Role must be ROLE_ADMIN or ROLE_STANDARD_USER!")
    private String role;
}
