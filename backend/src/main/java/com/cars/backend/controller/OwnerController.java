package com.cars.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import org.springframework.data.web.PagedModel;
import com.cars.backend.dto.OwnerRequestDTO;
import com.cars.backend.dto.OwnerResponseDTO;
import com.cars.backend.service.OwnerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Owners", description = "Manage car owners")
@RequestMapping("/api/owners")
public class OwnerController {

    private final OwnerService ownerService;

    public OwnerController(OwnerService ownerService) {
        this.ownerService = ownerService;
    }

    // ========== CREATE ==========
    @Operation(summary = "Create an owner")
    @PostMapping
    public ResponseEntity<OwnerResponseDTO> postOwner(@Valid @RequestBody OwnerRequestDTO owner) {
        OwnerResponseDTO savedOwner = ownerService.postOwner(owner);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedOwner);
    }

    // ========== READ ==========
    @Operation(summary = "List all owners",
            description = "Without parameters, returns every owner as an array. With the optional `page` "
                    + "parameter it returns one page instead (ordered by id): an object with `content` "
                    + "and `page` (size, number, totalElements, totalPages).")
    @Parameter(name = "page", in = ParameterIn.QUERY, required = false,
            description = "Zero-based page number. Setting it turns on pagination")
    @Parameter(name = "size", in = ParameterIn.QUERY, required = false,
            description = "Page size, from 1 to 100 (default 10). Only used together with `page`")
    @GetMapping
    public List<OwnerResponseDTO> getAllOwners() {
        return ownerService.getAllOwners();
    }

    // Optional pagination: GET /api/owners?page=0&size=10 (the plain GET still returns the full list).
    @Operation(hidden = true) // documented together with getAllOwners: OpenAPI allows one GET per path
    @GetMapping(params = "page")
    public PagedModel<OwnerResponseDTO> getOwnersPage(@Parameter(description = "Zero-based page number") @RequestParam int page,
                                           @Parameter(description = "Page size, from 1 to 100 (default 10)") @RequestParam(defaultValue = "10") int size) {
        return ownerService.getOwnersPage(page, size);
    }

    @Operation(summary = "Get an owner by id")
    @GetMapping("/{id}")
    public OwnerResponseDTO getOwnerById(@PathVariable Long id) {
        return ownerService.getOwnerById(id);
    }

    // ========== UPDATE ==========
    @Operation(summary = "Update an owner")
    @PutMapping("/{id}")
    public OwnerResponseDTO updateOwner(@PathVariable Long id, @Valid @RequestBody OwnerRequestDTO owner) {
        return ownerService.updateOwner(owner, id);
    }

    // ========== DELETE ==========
    @Operation(summary = "Delete an owner")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOwner(@PathVariable Long id) {
        ownerService.deleteOwner(id);
        return ResponseEntity.noContent().build();
    }

    // ========== Available Owners ==========
    @Operation(summary = "List owners that do not have a car yet")
    @GetMapping("/available")
    public List<OwnerResponseDTO> getAvailableOwners() {
        return ownerService.getAvailableOwners();
    }
}
