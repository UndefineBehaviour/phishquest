package com.phishquest.backend.controller;

import com.phishquest.backend.dto.*;
import com.phishquest.backend.service.ScenarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.phishquest.backend.repository.AttemptRepository;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ScenarioController {

    private final ScenarioService service;

    public ScenarioController(ScenarioService service) {
        this.service = service;
    }

    @GetMapping("/scenarios/next")
    public ResponseEntity<ScenarioDto> next(Authentication auth) {
        return service.nextScenario(auth.getName())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/answers")
    public ResponseEntity<AnswerResult> answer(@RequestBody AnswerRequest req, Authentication auth) {
        return service.evaluate(req, auth.getName())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/stats/me")
    public StatsDto myStats(Authentication auth) {
        return service.stats(auth.getName());
    }

    @GetMapping("/leaderboard")
    public List<AttemptRepository.LeaderRow> leaderboard() {
        return service.leaderboard();
    }
}