package com.cars.backend.auth;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Login {
    @Schema(description = "Login name", example = "admin")
    private String username;
    @Schema(description = "Password")
    private String password;
}
