package com.phishquest.backend.service;

import com.phishquest.backend.dto.AnswerRequest;
import com.phishquest.backend.dto.AssessmentStatus;
import com.phishquest.backend.dto.ScenarioDto;
import com.phishquest.backend.model.AppUser;
import com.phishquest.backend.model.AssessmentAnswer;
import com.phishquest.backend.model.Scenario;
import com.phishquest.backend.repository.AssessmentAnswerRepository;
import com.phishquest.backend.repository.AttemptRepository;
import com.phishquest.backend.repository.ScenarioRepository;
import com.phishquest.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

@Service
public class AssessmentService {

    private final ScenarioRepository scenarios;
    private final AssessmentAnswerRepository answers;
    private final UserRepository users;
    private final AttemptRepository attempts;

    public AssessmentService(ScenarioRepository scenarios, AssessmentAnswerRepository answers, UserRepository users, AttemptRepository attempts) {
        this.scenarios = scenarios;
        this.answers = answers;
        this.users = users;
        this.attempts = attempts;
    }

    @Transactional(readOnly = true)
    public AssessmentStatus status(String username, String type) {
        long total = scenarios.countByPool(type);
        long answered = answers.countByUserUsernameAndTestType(username, type);
        long score = answers.countByUserUsernameAndTestTypeAndCorrectTrue(username, type);
        return new AssessmentStatus(type, answered, total, total > 0 && answered >= total, score);
    }

    @Transactional(readOnly = true)
    public Optional<ScenarioDto> next(String username, String type) {
        requireUnlocked(username, type);
        Set<Long> done = new HashSet<>(answers.answeredIds(username, type));
        // fixed order (by id) so every participant sees the same questions in the same order
        return scenarios.findByPoolOrderByIdAsc(type).stream()
                .filter(s -> !done.contains(s.getId()))
                .findFirst()
                .map(ScenarioDto::from);
    }

    @Transactional
    public AssessmentStatus answer(String username, String type, AnswerRequest req) {
        requireUnlocked(username, type);
        Scenario s = scenarios.findById(req.scenarioId())
                .filter(x -> type.equals(x.getPool()))
                .orElseThrow(() -> new IllegalArgumentException("Not a question of this test"));
        if (answers.answeredIds(username, type).contains(s.getId())) {
            throw new IllegalStateException("Already answered");
        }
        AppUser user = users.findByUsername(username).orElseThrow();
        answers.save(new AssessmentAnswer(user, type, s, s.isPhishing() == req.phishing()));
        return status(username, type);
    }

    @Transactional
    public void consent(String username) {
        users.findByUsername(username).orElseThrow().consent();
    }
    
    @Transactional
    public void withdraw(String username) {
        answers.deleteByUserUsername(username);
        users.findByUsername(username).orElseThrow().withdraw();
    }

    private void requireUnlocked(String username, String type) {
        if (users.findByUsername(username).orElseThrow().getParticipantCode() == null) {
            throw new IllegalStateException("Consent required");
        }
        
        if (type.equals("POST") && !status(username, "PRE").done()) {
            throw new IllegalStateException("Take the pre-test first");
        }
        
        if (type.equals("POST") && attempts.answeredScenarioIds(username).stream().distinct().count() < 10) {
            throw new IllegalStateException("Play at least 10 different game cases before the post-test");
        }
    }
}