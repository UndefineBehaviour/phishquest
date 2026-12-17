package com.phishquest.backend.service;

import com.phishquest.backend.dto.*;
import com.phishquest.backend.model.AppUser;
import com.phishquest.backend.model.Attempt;
import com.phishquest.backend.model.Scenario;
import com.phishquest.backend.repository.AttemptRepository;
import com.phishquest.backend.repository.ScenarioRepository;
import com.phishquest.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class ScenarioService {

    private final ScenarioRepository repo;
    private final UserRepository users;
    private final AttemptRepository attempts;
    private final Random random = new Random();

    public ScenarioService(ScenarioRepository repo, UserRepository users, AttemptRepository attempts) {
        this.repo = repo;
        this.users = users;
        this.attempts = attempts;
    }

    public Optional<ScenarioDto> randomScenario() {
        List<Scenario> all = repo.findAll();
        if (all.isEmpty()) return Optional.empty();
        return Optional.of(ScenarioDto.from(all.get(random.nextInt(all.size()))));
    }

    @Transactional
    public Optional<AnswerResult> evaluate(AnswerRequest req, String username) {
        return repo.findById(req.scenarioId()).map(s -> {
            boolean correct = s.isPhishing() == req.phishing();
            int points = correct ? 10 * s.getDifficulty() : 0;

            AppUser user = users.findByUsername(username).orElseThrow();
            attempts.save(new Attempt(user, s, correct, points));

            List<RedFlagDto> flags = s.getRedFlags().stream()
                    .map(f -> new RedFlagDto(f.getLabel(), f.getExplanation()))
                    .toList();
            return new AnswerResult(correct, s.isPhishing(), points, s.getExplanation(), flags);
        });
    }

    @Transactional(readOnly = true)
    public StatsDto stats(String username) {
        return new StatsDto(
                attempts.countByUserUsername(username),
                attempts.countByUserUsernameAndCorrectTrue(username),
                attempts.totalPoints(username));
    }
}