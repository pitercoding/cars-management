package com.cars.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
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
    @Operation(summary = "List all accessories")
    @GetMapping
    public List<AccessoryResponseDTO> getAllAccessories() {
        return accessoryService.getAllAccessories();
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
