package com.topcom.topcom_server.config;

import com.topcom.topcom_server.models.ERole;
import com.topcom.topcom_server.models.Role;
import com.topcom.topcom_server.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RoleInitializer {

    @Bean
    public CommandLineRunner initRoles(RoleRepository roleRepository,
            com.topcom.topcom_server.repository.UserRepository userRepository,
            org.springframework.security.crypto.password.PasswordEncoder encoder) {
        return args -> {
            if (roleRepository.findByName(ERole.ROLE_USER).isEmpty()) {
                Role userRole = new Role();
                userRole.setName(ERole.ROLE_USER);
                roleRepository.save(userRole);
            }

            if (roleRepository.findByName(ERole.ROLE_MODERATOR).isEmpty()) {
                Role modRole = new Role();
                modRole.setName(ERole.ROLE_MODERATOR);
                roleRepository.save(modRole);
            }

            if (roleRepository.findByName(ERole.ROLE_ADMIN).isEmpty()) {
                Role adminRole = new Role();
                adminRole.setName(ERole.ROLE_ADMIN);
                roleRepository.save(adminRole);
            }

            // Seed Admin User
            if (!userRepository.existsByUsername("admin")) {
                com.topcom.topcom_server.models.User admin = new com.topcom.topcom_server.models.User(
                        "admin",
                        "admin@topcom.com",
                        encoder.encode("adminpassword"));

                java.util.Set<Role> roles = new java.util.HashSet<>();
                Role adminRole = roleRepository.findByName(ERole.ROLE_ADMIN)
                        .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                Role userRole = roleRepository.findByName(ERole.ROLE_USER)
                        .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                Role modRole = roleRepository.findByName(ERole.ROLE_MODERATOR)
                        .orElseThrow(() -> new RuntimeException("Error: Role is not found."));

                roles.add(adminRole);
                roles.add(userRole);
                roles.add(modRole);

                admin.setRoles(roles);
                admin.setEnabled(true); // Verification skipped for admin
                admin.setVerificationCode(null);

                userRepository.save(admin);
                System.out.println("Admin user seeded successfully!");
            }
        };
    }
}
