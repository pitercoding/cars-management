package com.cars.backend.controller;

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
    @PostMapping
    public ResponseEntity<CarResponseDTO> postCar(@Valid @RequestBody CarRequestDTO car) {
        return ResponseEntity.status(HttpStatus.CREATED).body(carService.postCar(car));
    }

    // ========== READ ========== //
    @GetMapping
    public List<CarResponseDTO> getAllCars() {
        return carService.getAllCars();
    }

    // Optional pagination: GET /api/cars?page=0&size=10 (the plain GET /api/cars
    // still returns the full list for existing clients).
    @GetMapping(params = "page")
    public PagedModel<CarResponseDTO> getCarsPage(@RequestParam int page,
                                                  @RequestParam(defaultValue = "10") int size) {
        return carService.getCarsPage(page, size);
    }

    // AUTOMATICALLY DERIVED QUERY
    @GetMapping("/findByName")
    public ResponseEntity<List<CarResponseDTO>> findByName(@RequestParam String name) {
        List<CarResponseDTO> carNameList = carService.findByName(name);
        return ResponseEntity.ok(carNameList);
    }

    // AUTOMATICALLY DERIVED QUERY
    @GetMapping("/findByBrand")
    public ResponseEntity<List<CarResponseDTO>> findByBrandId(@RequestParam Long brandId) {
        List<CarResponseDTO> carBrandList = carService.findByBrandId(brandId);
        return ResponseEntity.ok(carBrandList);
    }

    // AUTOMATICALLY DERIVED QUERY
    @GetMapping("/findByManufactureYearGreaterThan")
    public ResponseEntity<List<CarResponseDTO>> findByManufactureYearGreaterThan(@RequestParam int manufactureYear) {
        List<CarResponseDTO> carManufactureYear = carService.findByManufactureYearGreaterThan(manufactureYear);
        return ResponseEntity.ok(carManufactureYear);
    }

    // ========== READ by ID ========== //
    @GetMapping("/{id}")
    public CarResponseDTO getCarById(@PathVariable Long id) {
        return carService.getCarById(id);
    }

    // ========== UPDATE ========== //
    @PutMapping("/{id}")
    public CarResponseDTO updateCar(@PathVariable Long id, @Valid @RequestBody CarRequestDTO car) {
        return carService.updateCar(car, id);
    }

    // ========== DELETE ========== //
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCar(@PathVariable Long id) {
        carService.deleteCar(id);
        return ResponseEntity.noContent().build();
    }

}
