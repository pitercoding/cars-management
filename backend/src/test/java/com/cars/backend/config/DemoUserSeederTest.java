package com.cars.backend.config;

import com.cars.backend.auth.User;
import com.cars.backend.auth.UserRepository;
import com.cars.backend.auth.UserRoles;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DemoUserSeederTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;

    private DemoUserSeeder seeder(String username, String password) {
        return new DemoUserSeeder(userRepository, passwordEncoder, new DemoAccount(username, password));
    }

    @Test
    void createsTheDemoUserWithTheStandardRoleAndAnEncodedPassword() {
        when(userRepository.findByUsername("demo")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("demo-pass")).thenReturn("encoded");

        seeder("demo", "demo-pass").run();

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertEquals("demo", saved.getValue().getUsername());
        assertEquals("encoded", saved.getValue().getPassword());
        assertEquals(UserRoles.STANDARD_USER, saved.getValue().getRole());
    }

    @Test
    void doesNothingWhenTheDemoAccountIsNotConfigured() {
        seeder("demo", "").run();

        verifyNoInteractions(userRepository);
    }

    @Test
    void keepsAnExistingDemoUserUntouched() {
        when(userRepository.findByUsername("demo")).thenReturn(Optional.of(new User()));

        seeder("demo", "demo-pass").run();

        verify(userRepository, never()).save(any());
    }
}
