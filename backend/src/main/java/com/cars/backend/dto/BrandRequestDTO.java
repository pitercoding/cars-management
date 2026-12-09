package com.cars.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BrandRequestDTO {
    @Schema(description = "Brand name", example = "Honda")
    @NotBlank(message = "Brand name is required!")
    private String name;

    @Schema(description = "Tax identification number, unique per brand", example = "12.345.678/0001-90")
    @NotBlank(message = "Tax Identification Number is required!")
    private String taxIdentificationNumber;
}
