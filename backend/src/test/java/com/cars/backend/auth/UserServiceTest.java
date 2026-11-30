package com.cars.backend.auth;

import com.cars.backend.config.DemoAccount;
import com.cars.backend.exception.DemoAccountRestrictedException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private DemoAccount demoAccount;
    @InjectMocks
    private UserService userService;

    private UserRequestDTO createDto(String username) {
        UserRequestDTO dto = new UserRequestDTO();
        dto.setFullName("Jane Doe");
        dto.setUsername(username);
        dto.setPassword("secret1");
        dto.setRole(UserRoles.STANDARD_USER);
        return dto;
    }

    private User existingUser(Long id, String username) {
        User user = new User();
        user.setId(id);
        user.setFullName("Jane Doe");
        user.setUsername(username);
        user.setPassword("stored-hash");
        user.setRole(UserRoles.STANDARD_USER);
        return user;
    }

    @Test
    void postUserEncodesPasswordAndNeverReturnsIt() {
        when(userRepository.findByUsername("jane")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("secret1")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserResponseDTO response = userService.postUser(createDto("jane"));

        assertEquals("jane", response.getUsername());
        verify(passwordEncoder).encode("secret1");
    }

    @Test
    void postUserRejectsDuplicateUsername() {
        when(userRepository.findByUsername("jane")).thenReturn(Optional.of(existingUser(1L, "jane")));

        assertThrows(IllegalArgumentException.class, () -> userService.postUser(createDto("jane")));
        verify(userRepository, never()).save(any());
    }

    @Test
    void updateUserKeepsPasswordWhenEmpty() {
        User existing = existingUser(1L, "jane");
        when(userRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(userRepository.findByUsername("jane")).thenReturn(Optional.of(existing));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserUpdateRequestDTO dto = new UserUpdateRequestDTO();
        dto.setFullName("Jane Updated");
        dto.setUsername("jane");
        dto.setPassword("");
        dto.setRole(UserRoles.ADMIN);

        userService.updateUser(dto, 1L);

        assertEquals("stored-hash", existing.getPassword());
        assertEquals(UserRoles.ADMIN, existing.getRole());
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void updateUserRejectsUsernameOwnedByAnotherUser() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(existingUser(1L, "jane")));
        when(userRepository.findByUsername("john")).thenReturn(Optional.of(existingUser(2L, "john")));

        UserUpdateRequestDTO dto = new UserUpdateRequestDTO();
        dto.setFullName("Jane");
        dto.setUsername("john");
        dto.setRole(UserRoles.STANDARD_USER);

        assertThrows(IllegalArgumentException.class, () -> userService.updateUser(dto, 1L));
        verify(userRepository, never()).save(any());
    }

    @Test
    void updatePasswordRejectsWrongCurrentPassword() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(existingUser(1L, "jane")));
        when(passwordEncoder.matches("wrong", "stored-hash")).thenReturn(false);

        assertThrows(IllegalArgumentException.class,
                () -> userService.updatePassword(1L, "wrong", "newpass"));
        verify(userRepository, never()).save(any());
    }

    @Test
    void updatePasswordEncodesNewPasswordWhenCurrentMatches() {
        User existing = existingUser(1L, "jane");
        when(userRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(passwordEncoder.matches("current", "stored-hash")).thenReturn(true);
        when(passwordEncoder.encode("newpass")).thenReturn("new-hash");

        userService.updatePassword(1L, "current", "newpass");

        assertEquals("new-hash", existing.getPassword());
        verify(userRepository).save(existing);
    }

    @Test
    void updatePasswordIsRefusedForTheDemoAccount() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(existingUser(1L, "demo")));
        when(demoAccount.isDemoUser("demo")).thenReturn(true);

        assertThrows(DemoAccountRestrictedException.class,
                () -> userService.updatePassword(1L, "current", "newpass"));
        verify(userRepository, never()).save(any());
    }
}
