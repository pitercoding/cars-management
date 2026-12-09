package com.cars.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import org.springframework.data.web.PagedModel;
import com.cars.backend.dto.AccessoryRequestDTO;
import com.cars.backend.dto.AccessoryResponseDTO;
import com.cars.backend.service.AccessoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Accessories", description = "Manage car accessories")
@RequestMapping("/api/accessories")
public class AccessoryController {

    private final AccessoryService accessoryService;

    public AccessoryController(AccessoryService accessoryService) {
        this.accessoryService = accessoryService;
    }

    // ========== CREATE ==========
    @Operation(summary = "Create an accessory")
    @PostMapping
    public ResponseEntity<AccessoryResponseDTO> postAccessory(@Valid @RequestBody AccessoryRequestDTO accessory) {
        AccessoryResponseDTO savedAccessory = accessoryService.postAccessory(accessory);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedAccessory);
    }

    // ========== READ ==========
    @Operation(summary = "List all accessories",
            description = "Without parameters, returns every accessory as an array. With the optional `page` "
                    + "parameter it returns one page instead (ordered by id): an object with `content` "
                    + "and `page` (size, number, totalElements, totalPages).")
    @Parameter(name = "page", in = ParameterIn.QUERY, required = false,
            description = "Zero-based page number. Setting it turns on pagination")
    @Parameter(name = "size", in = ParameterIn.QUERY, required = false,
            description = "Page size, from 1 to 100 (default 10). Only used together with `page`")
    @GetMapping
    public List<AccessoryResponseDTO> getAllAccessories() {
        return accessoryService.getAllAccessories();
    }

    // Optional pagination: GET /api/accessories?page=0&size=10 (the plain GET still returns the full list).
    @Operation(hidden = true) // documented together with getAllAccessories: OpenAPI allows one GET per path
    @GetMapping(params = "page")
    public PagedModel<AccessoryResponseDTO> getAccessoriesPage(@Parameter(description = "Zero-based page number") @RequestParam int page,
                                           @Parameter(description = "Page size, from 1 to 100 (default 10)") @RequestParam(defaultValue = "10") int size) {
        return accessoryService.getAccessoriesPage(page, size);
    }

    @Operation(summary = "Get an accessory by id")
    @GetMapping("/{id}")
    public AccessoryResponseDTO getAccessoryById(@PathVariable Long id) {
        return accessoryService.getAccessoryById(id);
    }

    // ========== UPDATE ==========
    @Operation(summary = "Update an accessory")
    @PutMapping("/{id}")
    public AccessoryResponseDTO updateAccessory(@PathVariable Long id, @Valid @RequestBody AccessoryRequestDTO accessory) {
        return accessoryService.updateAccessory(accessory, id);
    }

    // ========== DELETE ==========
    @Operation(summary = "Delete an accessory")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAccessory(@PathVariable Long id) {
        accessoryService.deleteAccessory(id);
        return ResponseEntity.noContent().build();
    }
}
