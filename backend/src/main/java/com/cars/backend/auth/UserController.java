package com.cars.backend.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import org.springframework.data.web.PagedModel;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "Users", description = "Manage users (admin only) and change your own password")
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // ========== CREATE ==========
    @Operation(summary = "Create a user (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<UserResponseDTO> postUser(@Valid @RequestBody UserRequestDTO dto) {
        UserResponseDTO savedUser = userService.postUser(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
    }

    // ========== READ ==========
    @Operation(summary = "List all users (admin only)",
            description = "Without parameters, returns every user as an array. With the optional `page` "
                    + "parameter it returns one page instead (ordered by id): an object with `content` "
                    + "and `page` (size, number, totalElements, totalPages).")
    @Parameter(name = "page", in = ParameterIn.QUERY, required = false,
            description = "Zero-based page number. Setting it turns on pagination")
    @Parameter(name = "size", in = ParameterIn.QUERY, required = false,
            description = "Page size, from 1 to 100 (default 10). Only used together with `page`")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<UserResponseDTO> getAllUsers() {
        return userService.getAllUsers();
    }

    // Optional pagination: GET /api/users?page=0&size=10 (the plain GET still returns the full list).
    @Operation(hidden = true) // documented together with getAllUsers: OpenAPI allows one GET per path
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping(params = "page")
    public PagedModel<UserResponseDTO> getUsersPage(@Parameter(description = "Zero-based page number") @RequestParam int page,
                                                    @Parameter(description = "Page size, from 1 to 100 (default 10)") @RequestParam(defaultValue = "10") int size) {
        return userService.getUsersPage(page, size);
    }

    @Operation(summary = "Get a user by id (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public UserResponseDTO getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    // ========== UPDATE ==========
    @Operation(summary = "Update a user (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public UserResponseDTO updateUser(@PathVariable Long id, @Valid @RequestBody UserUpdateRequestDTO dto) {
        return userService.updateUser(dto, id);
    }

    // ========== DELETE ==========
    @Operation(summary = "Delete a user (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    // ========== PASSWORD ==========
    @Operation(summary = "Change your own password")
    @PutMapping("/me/password")
    public ResponseEntity<Void> updateMyPassword(
            @Valid @RequestBody ChangePasswordDTO dto,
            Authentication auth) {

        User currentUser = (User) auth.getPrincipal();

        userService.updatePassword(currentUser.getId(), dto.getCurrentPassword(), dto.getPassword());

        return ResponseEntity.ok().build();
    }

}

