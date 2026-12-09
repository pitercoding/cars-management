package com.cars.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import org.springframework.data.web.PagedModel;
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
    @Operation(summary = "List all brands",
            description = "Without parameters, returns every brand as an array. With the optional `page` "
                    + "parameter it returns one page instead (ordered by id): an object with `content` "
                    + "and `page` (size, number, totalElements, totalPages).")
    @Parameter(name = "page", in = ParameterIn.QUERY, required = false,
            description = "Zero-based page number. Setting it turns on pagination")
    @Parameter(name = "size", in = ParameterIn.QUERY, required = false,
            description = "Page size, from 1 to 100 (default 10). Only used together with `page`")
    @GetMapping
    public List<BrandResponseDTO> getAllBrands() {
        return brandService.getAllBrands();
    }

    // Optional pagination: GET /api/brands?page=0&size=10 (the plain GET still returns the full list).
    @Operation(hidden = true) // documented together with getAllBrands: OpenAPI allows one GET per path
    @GetMapping(params = "page")
    public PagedModel<BrandResponseDTO> getBrandsPage(@Parameter(description = "Zero-based page number") @RequestParam int page,
                                           @Parameter(description = "Page size, from 1 to 100 (default 10)") @RequestParam(defaultValue = "10") int size) {
        return brandService.getBrandsPage(page, size);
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
