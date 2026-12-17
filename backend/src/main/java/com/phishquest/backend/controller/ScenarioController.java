package com.phishquest.backend.controller;

import com.phishquest.backend.dto.*;
import com.phishquest.backend.service.ScenarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ScenarioController {

    private final ScenarioService service;

    public ScenarioController(ScenarioService service) {
        this.service = service;
    }

    @GetMapping("/scenarios/random")
    public ResponseEntity<ScenarioDto> random() {
        return service.randomScenario()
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
}