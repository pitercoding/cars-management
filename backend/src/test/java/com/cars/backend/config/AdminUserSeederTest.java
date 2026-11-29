package com.cars.backend.config;

import com.cars.backend.auth.User;
import com.cars.backend.auth.UserRepository;
import com.cars.backend.auth.UserRoles;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminUserSeederTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;

    private AdminUserSeeder seeder;

    @BeforeEach
    void setUp() {
        seeder = new AdminUserSeeder(userRepository, passwordEncoder);
    }

    private void configure(String username, String password) {
        ReflectionTestUtils.setField(seeder, "adminUsername", username);
        ReflectionTestUtils.setField(seeder, "adminPassword", password);
    }

    @Test
    void createsTheAdminWithAnEncodedPassword() {
        configure("admin", "s3cret-pass");
        when(userRepository.findByUsername("admin")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("s3cret-pass")).thenReturn("encoded");

        seeder.run();

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertEquals("admin", saved.getValue().getUsername());
        assertEquals("encoded", saved.getValue().getPassword());
        assertEquals(UserRoles.ADMIN, saved.getValue().getRole());
    }

    @Test
    void doesNothingWhenCredentialsAreNotConfigured() {
        configure("", "");

        seeder.run();

        verifyNoInteractions(userRepository);
    }

    @Test
    void doesNothingWhenOnlyOneCredentialIsConfigured() {
        configure("admin", " ");

        seeder.run();

        verifyNoInteractions(userRepository);
    }

    @Test
    void keepsTheExistingAdminUntouched() {
        configure("admin", "s3cret-pass");
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(new User()));

        seeder.run();

        verify(userRepository, never()).save(any());
    }
}
