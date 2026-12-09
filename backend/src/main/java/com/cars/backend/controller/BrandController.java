package com.cars.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import com.cars.backend.dto.BrandRequestDTO;
import com.cars.backend.dto.BrandResponseDTO;
import com.cars.backend.service.BrandService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Brands", description = "Manage car brands")
@RequestMapping("/api/brands")
public class BrandController {

    private final BrandService brandService;

    public BrandController(BrandService brandService) {
        this.brandService = brandService;
    }

    // ========== CREATE ==========
    @Operation(summary = "Create a brand")
    @PostMapping
    public ResponseEntity<BrandResponseDTO> postBrand(@Valid @RequestBody BrandRequestDTO brand) {
        BrandResponseDTO savedBrand = brandService.postBrand(brand);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedBrand);
    }

    // ========== READ ==========
    @Operation(summary = "List all brands")
    @GetMapping
    public List<BrandResponseDTO> getAllBrands() {
        return brandService.getAllBrands();
    }

    @Operation(summary = "Get a brand by id")
    @GetMapping("/{id}")
    public BrandResponseDTO getBrandById(@PathVariable Long id) {
        return brandService.getBrandById(id);
    }

    // ========== UPDATE ==========
    @Operation(summary = "Update a brand")
    @PutMapping("/{id}")
    public BrandResponseDTO updateBrand(@PathVariable Long id, @Valid @RequestBody BrandRequestDTO brand) {
        return brandService.updateBrand(brand, id);
    }

    // ========== DELETE ==========
    @Operation(summary = "Delete a brand")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBrand(@PathVariable Long id) {
        brandService.deleteBrand(id);
        return ResponseEntity.noContent().build();
    }
}
