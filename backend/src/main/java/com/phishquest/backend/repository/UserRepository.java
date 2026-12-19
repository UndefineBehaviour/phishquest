package com.phishquest.backend.repository;

import com.phishquest.backend.model.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByUsername(String username);
    
    long countByRole(String role);
    
    boolean existsByUsername(String username);
}