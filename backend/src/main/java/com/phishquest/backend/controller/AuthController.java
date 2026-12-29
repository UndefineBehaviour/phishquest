package com.phishquest.backend.controller;

import com.phishquest.backend.dto.MeResponse;
import com.phishquest.backend.dto.RegisterRequest;
import com.phishquest.backend.model.AppUser;
import com.phishquest.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;
    private final PasswordEncoder encoder;

    public AuthController(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        String username = req.username() == null ? "" : req.username().trim();
        String password = req.password() == null ? "" : req.password();

        if (!username.matches("[A-Za-z0-9_]{3,30}")) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Username must be 3-30 letters, digits or underscores"));
        }
        if (password.length() < 8) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Password must be at least 8 characters"));
        }

        if (password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password is too long"));
        }

        if (users.existsByUsername(username)) {
            return ResponseEntity.status(409).body(Map.of("error", "Username already taken"));
        }

        users.save(new AppUser(username, encoder.encode(password), "PLAYER"));
        return ResponseEntity.status(201).body(Map.of("message", "Registered"));
    }

    @GetMapping("/me")
    public MeResponse me(Authentication auth) {
        String role = auth.getAuthorities().stream()
                .findFirst()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .orElse("");
        return new MeResponse(auth.getName(), role);
    }
}