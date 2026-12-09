package com.cars.backend.auth;

import com.cars.backend.config.DemoAccount;
import com.cars.backend.exception.DemoAccountRestrictedException;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PagedModel;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DemoAccount demoAccount;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       DemoAccount demoAccount) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.demoAccount = demoAccount;
    }

    // =========================
    // PRIVATE HELPERS
    // =========================

    private User getUserEntityById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException("User not found with id: " + id)
                );
    }

    private UserResponseDTO toResponseDTO(User user) {
        return new UserResponseDTO(
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getRole()
        );
    }

    // =========================
    // CREATE
    // =========================

    @Transactional
    public UserResponseDTO postUser(UserRequestDTO dto) {

        if (userRepository.findByUsername(dto.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username already exists.");
        }

        User user = new User();
        user.setFullName(dto.getFullName());
        user.setUsername(dto.getUsername());
        user.setRole(dto.getRole());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));

        return toResponseDTO(userRepository.save(user));
    }

    // =========================
    // READ
    // =========================

    public List<UserResponseDTO> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    /** Optional paginated listing, ordered by id (see {@link com.cars.backend.service.Paging}). */
    public PagedModel<UserResponseDTO> getUsersPage(int page, int size) {
        return new PagedModel<>(userRepository.findAll(com.cars.backend.service.Paging.of(page, size, Sort.by(User::getId)))
                .map(this::toResponseDTO));
    }

    public UserResponseDTO getUserById(Long id) {
        return toResponseDTO(getUserEntityById(id));
    }

    // =========================
    // UPDATE
    // =========================

    @Transactional
    public UserResponseDTO updateUser(UserUpdateRequestDTO dto, Long id) {

        User existing = getUserEntityById(id);

        userRepository.findByUsername(dto.getUsername())
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new IllegalArgumentException("Username already exists.");
                });

        existing.setFullName(dto.getFullName());
        existing.setUsername(dto.getUsername());
        existing.setRole(dto.getRole());

        if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
            existing.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        return toResponseDTO(userRepository.save(existing));
    }

    // =========================
    // DELETE
    // =========================

    @Transactional
    public void deleteUser(Long id) {
        User existing = getUserEntityById(id);
        userRepository.delete(existing);
    }

    // =========================
    // PASSWORD
    // =========================

    @Transactional
    public void updatePassword(Long userId, String currentPassword, String newPassword) {
        User user = getUserEntityById(userId);

        // The demo account is shared, so one visitor must not lock the others out
        if (demoAccount.isDemoUser(user.getUsername())) {
            throw new DemoAccountRestrictedException("The demo account cannot change its password.");
        }

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect.");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
}
