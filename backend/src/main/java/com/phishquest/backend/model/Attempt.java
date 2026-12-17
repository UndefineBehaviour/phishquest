package com.phishquest.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "attempts")
public class Attempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scenario_id")
    private Scenario scenario;

    private boolean correct;
    private int points;
    private LocalDateTime answeredAt = LocalDateTime.now();

    protected Attempt() {}

    public Attempt(AppUser user, Scenario scenario, boolean correct, int points) {
        this.user = user;
        this.scenario = scenario;
        this.correct = correct;
        this.points = points;
    }

    public Long getId() { return id; }
    public AppUser getUser() { return user; }
    public Scenario getScenario() { return scenario; }
    public boolean isCorrect() { return correct; }
    public int getPoints() { return points; }
    public LocalDateTime getAnsweredAt() { return answeredAt; }
}