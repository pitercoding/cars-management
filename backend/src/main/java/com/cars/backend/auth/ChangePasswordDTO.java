package com.cars.backend.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChangePasswordDTO {

    @Schema(description = "Your current password")
    @NotBlank(message = "Current password is required!")
    private String currentPassword;

    @Schema(description = "The new password, 4 to 72 characters")
    @NotBlank(message = "Password cannot be blank!")
    @Size(min = 4, max = 72, message = "Password must have between 4 and 72 characters!")
    private String password;
}
