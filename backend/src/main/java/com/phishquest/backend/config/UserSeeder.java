package com.phishquest.backend.config;

import com.phishquest.backend.model.AppUser;
import com.phishquest.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class UserSeeder {

    @Bean
    CommandLineRunner seedInstructor(UserRepository users, PasswordEncoder encoder,
                                     @Value("${INSTRUCTOR_PASSWORD:}") String instructorPassword) {
        return args -> {
            if (instructorPassword.isBlank()) {
                System.out.println("INSTRUCTOR_PASSWORD not set - instructor account not created.");
                return;
            }
            if (!users.existsByUsername("instructor")) {
                users.save(new AppUser("instructor", encoder.encode(instructorPassword), "INSTRUCTOR"));
            }
        };
    }
}