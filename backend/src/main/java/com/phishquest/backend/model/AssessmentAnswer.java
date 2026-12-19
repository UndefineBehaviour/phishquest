package com.phishquest.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "assessment_answers",
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "test_type", "scenario_id"}))
public class AssessmentAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private AppUser user;

    @Column(name = "test_type", nullable = false, length = 4)
    private String testType;        // PRE or POST

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scenario_id")
    private Scenario scenario;

    private boolean correct;
    private LocalDateTime answeredAt = LocalDateTime.now();

    protected AssessmentAnswer() {}

    public AssessmentAnswer(AppUser user, String testType, Scenario scenario, boolean correct) {
        this.user = user;
        this.testType = testType;
        this.scenario = scenario;
        this.correct = correct;
    }
}