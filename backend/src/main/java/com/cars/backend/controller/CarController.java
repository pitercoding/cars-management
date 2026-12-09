package com.cars.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import com.cars.backend.dto.CarRequestDTO;
import com.cars.backend.dto.CarResponseDTO;
import com.cars.backend.service.CarService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.data.web.PagedModel;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Cars", description = "Manage cars, with search and optional pagination")
@RequestMapping("/api/cars")
public class CarController {

    private final CarService carService;

    public CarController(CarService carService) {
        this.carService = carService;
    }

    // ========== CREATE ========== //
    @Operation(summary = "Create a car")
    @PostMapping
    public ResponseEntity<CarResponseDTO> postCar(@Valid @RequestBody CarRequestDTO car) {
        return ResponseEntity.status(HttpStatus.CREATED).body(carService.postCar(car));
    }

    // ========== READ ========== //
    @Operation(summary = "List cars",
            description = "Without parameters, returns every car as an array. With the optional `page` "
                    + "parameter it returns one page instead (ordered by id): an object with `content` "
                    + "(the cars) and `page` (size, number, totalElements, totalPages).")
    @Parameter(name = "page", in = ParameterIn.QUERY, required = false,
            description = "Zero-based page number. Setting it turns on pagination")
    @Parameter(name = "size", in = ParameterIn.QUERY, required = false,
            description = "Page size, from 1 to 100 (default 10). Only used together with `page`")
    @GetMapping
    public List<CarResponseDTO> getAllCars() {
        return carService.getAllCars();
    }

    // Optional pagination: GET /api/cars?page=0&size=10 (the plain GET /api/cars
    // still returns the full list for existing clients).
    @Operation(hidden = true) // documented together with getAllCars: OpenAPI allows one GET per path
    @GetMapping(params = "page")
    public PagedModel<CarResponseDTO> getCarsPage(@Parameter(description = "Zero-based page number") @RequestParam int page,
                                                  @Parameter(description = "Page size, from 1 to 100 (default 10)") @RequestParam(defaultValue = "10") int size) {
        return carService.getCarsPage(page, size);
    }

    // AUTOMATICALLY DERIVED QUERY
    @Operation(summary = "Find cars by name")
    @GetMapping("/findByName")
    public ResponseEntity<List<CarResponseDTO>> findByName(@Parameter(description = "Exact car name") @RequestParam String name) {
        List<CarResponseDTO> carNameList = carService.findByName(name);
        return ResponseEntity.ok(carNameList);
    }

    // AUTOMATICALLY DERIVED QUERY
    @Operation(summary = "Find cars of a brand")
    @GetMapping("/findByBrand")
    public ResponseEntity<List<CarResponseDTO>> findByBrandId(@Parameter(description = "Id of the brand") @RequestParam Long brandId) {
        List<CarResponseDTO> carBrandList = carService.findByBrandId(brandId);
        return ResponseEntity.ok(carBrandList);
    }

    // AUTOMATICALLY DERIVED QUERY
    @Operation(summary = "Find cars made after a year")
    @GetMapping("/findByManufactureYearGreaterThan")
    public ResponseEntity<List<CarResponseDTO>> findByManufactureYearGreaterThan(@Parameter(description = "Only cars made after this year") @RequestParam int manufactureYear) {
        List<CarResponseDTO> carManufactureYear = carService.findByManufactureYearGreaterThan(manufactureYear);
        return ResponseEntity.ok(carManufactureYear);
    }

    // ========== READ by ID ========== //
    @Operation(summary = "Get a car by id")
    @GetMapping("/{id}")
    public CarResponseDTO getCarById(@PathVariable Long id) {
        return carService.getCarById(id);
    }

    // ========== UPDATE ========== //
    @Operation(summary = "Update a car")
    @PutMapping("/{id}")
    public CarResponseDTO updateCar(@PathVariable Long id, @Valid @RequestBody CarRequestDTO car) {
        return carService.updateCar(car, id);
    }

    // ========== DELETE ========== //
    @Operation(summary = "Delete a car")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCar(@PathVariable Long id) {
        carService.deleteCar(id);
        return ResponseEntity.noContent().build();
    }

}
