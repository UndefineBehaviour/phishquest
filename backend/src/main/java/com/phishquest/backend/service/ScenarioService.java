package com.phishquest.backend.service;

import com.phishquest.backend.dto.*;
import com.phishquest.backend.model.Scenario;
import com.phishquest.backend.repository.ScenarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class ScenarioService {

    private final ScenarioRepository repo;
    private final Random random = new Random();

    public ScenarioService(ScenarioRepository repo) {
        this.repo = repo;
    }

    public Optional<ScenarioDto> randomScenario() {
        List<Scenario> all = repo.findAll();
        if (all.isEmpty()) return Optional.empty();
        return Optional.of(ScenarioDto.from(all.get(random.nextInt(all.size()))));
    }

    @Transactional(readOnly = true)
    public Optional<AnswerResult> evaluate(AnswerRequest req) {
        return repo.findById(req.scenarioId()).map(s -> {
            boolean correct = s.isPhishing() == req.phishing();
            int points = correct ? 10 * s.getDifficulty() : 0;
            List<RedFlagDto> flags = s.getRedFlags().stream()
                    .map(f -> new RedFlagDto(f.getLabel(), f.getExplanation()))
                    .toList();
            return new AnswerResult(correct, s.isPhishing(), points, s.getExplanation(), flags);
        });
    }
}