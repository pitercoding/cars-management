package com.cars.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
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
    @Operation(summary = "List all owners")
    @GetMapping
    public List<OwnerResponseDTO> getAllOwners() {
        return ownerService.getAllOwners();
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
