package com.phishquest.backend.model;

import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.*;

@Entity
@Table(name = "scenarios")
public class Scenario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 20)
    private String type;            // EMAIL, LOGIN_PAGE, SMS, CHAT

    @Column(nullable = false)
    private int difficulty;         // 1, 2 or 3

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(nullable = false)
    private boolean phishing;       // true = this is a scam

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Column(length = 120)
    private String sender;

    @Column(length = 200)
    private String subject;

    @Column(length = 300)
    private String url;

    @Column(length = 10)
    private String pool = "PLAY";

    private Boolean retired; // null (old rows) means active

    public boolean isRetired() { return Boolean.TRUE.equals(retired); }
    public void setRetired(boolean retired) { this.retired = retired; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public int getDifficulty() { return difficulty; }
    public void setDifficulty(int difficulty) { this.difficulty = difficulty; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public boolean isPhishing() { return phishing; }
    public void setPhishing(boolean phishing) { this.phishing = phishing; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public String getSender() { return sender; }
    public void setSender(String sender) { this.sender = sender; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public String getPool() { return pool; }
    public void setPool(String pool) { this.pool = pool; }

        @OneToMany(mappedBy = "scenario", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RedFlag> redFlags = new ArrayList<>();

    public List<RedFlag> getRedFlags() { return redFlags; }

    public void addRedFlag(String label, String explanation) {
        RedFlag f = new RedFlag();
        f.setLabel(label);
        f.setExplanation(explanation);
        f.setScenario(this);
        redFlags.add(f);
    }
}