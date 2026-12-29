package com.phishquest.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class AppUser {

    private String participantCode;     // null until the player agrees to the study
    private LocalDateTime consentedAt;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String username;

    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false, length = 20)
    private String role;            // PLAYER or INSTRUCTOR

    private int currentLevel = 1;
    private LocalDateTime levelChangedAt;

    private LocalDateTime createdAt = LocalDateTime.now();

    protected AppUser() {}

    public AppUser(String username, String passwordHash, String role) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public String getRole() { return role; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public int getCurrentLevel() { return currentLevel; }
    public void setCurrentLevel(int currentLevel) { this.currentLevel = currentLevel; }
    public LocalDateTime getLevelChangedAt() { return levelChangedAt; }
    public void setLevelChangedAt(LocalDateTime levelChangedAt) { this.levelChangedAt = levelChangedAt; }
    public String getParticipantCode() { return participantCode; }

    public void consent() {
        if (participantCode != null) return;
        participantCode = "P-" + java.util.UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        consentedAt = LocalDateTime.now();
    }

    public void withdraw() {
        participantCode = null;
        consentedAt = null;
    }
}