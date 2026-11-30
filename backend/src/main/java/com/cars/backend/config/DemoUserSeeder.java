package com.cars.backend.config;

import com.cars.backend.auth.User;
import com.cars.backend.auth.UserRepository;
import com.cars.backend.auth.UserRoles;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates the demo user (standard role, never admin) on startup when it is enabled. */
@Component
public class DemoUserSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DemoAccount demoAccount;

    public DemoUserSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder,
                          DemoAccount demoAccount) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.demoAccount = demoAccount;
    }

    @Override
    public void run(String... args) {
        if (!demoAccount.isEnabled()
                || userRepository.findByUsername(demoAccount.getUsername()).isPresent()) {
            return;
        }

        User demo = new User();
        demo.setFullName("Demo User");
        demo.setUsername(demoAccount.getUsername());
        demo.setPassword(passwordEncoder.encode(demoAccount.getPassword()));
        demo.setRole(UserRoles.STANDARD_USER);
        userRepository.save(demo);
    }
}
