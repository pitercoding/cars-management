package com.cars.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class OwnerRequestDTO {
    @Schema(description = "Full name of the owner", example = "Racha Cuca")
    @NotBlank(message = "Full name is required!")
    private String fullName;

    @Schema(description = "Date of birth (yyyy-MM-dd)", example = "1990-05-20")
    @NotNull(message = "Date of birth is required!")
    private LocalDate dateOfBirth;

    @Schema(description = "Driver's license number, unique per owner", example = "12345678900")
    @NotBlank(message = "Driver's license is required!")
    private String driversLicense;
}
