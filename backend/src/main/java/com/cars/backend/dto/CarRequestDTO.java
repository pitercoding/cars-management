package com.cars.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CarRequestDTO {
    @Schema(description = "Name of the car", example = "Civic")
    @NotBlank(message = "Car name is required!")
    private String name;

    @Schema(description = "Model or version", example = "EX")
    @NotBlank(message = "Car model is required!")
    private String model;

    @Schema(description = "Year the car was made", example = "2020")
    private int manufactureYear;

    @Schema(description = "Id of an existing brand", example = "1")
    @NotNull(message = "Brand is required!")
    private Long brandId;

    @Schema(description = "Id of an existing owner, or null for no owner. An owner can have only one car", example = "1")
    private Long ownerId;

    @Schema(description = "Ids of existing accessories")
    private List<Long> accessoryIds;
}
