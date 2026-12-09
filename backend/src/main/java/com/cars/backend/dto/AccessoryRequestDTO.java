package com.cars.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AccessoryRequestDTO {
    @Schema(description = "Accessory name, unique", example = "Air conditioning")
    @NotBlank(message = "Accessory name is required!")
    private String name;
}
