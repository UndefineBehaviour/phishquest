package com.phishquest.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "red_flags")
public class RedFlag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scenario_id")
    private Scenario scenario;

    @Column(nullable = false)
    private String label;           // e.g. "Urgent threat"

    @Column(columnDefinition = "TEXT")
    private String explanation;     // why this is a warning sign

    public Long getId() { return id; }
    public Scenario getScenario() { return scenario; }
    public void setScenario(Scenario scenario) { this.scenario = scenario; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
}