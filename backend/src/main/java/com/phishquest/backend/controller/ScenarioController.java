package com.phishquest.backend.controller;

import com.phishquest.backend.model.Scenario;
import com.phishquest.backend.repository.ScenarioRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Random;

@RestController
@RequestMapping("/api/scenarios")
public class ScenarioController {

    private final ScenarioRepository repo;

    public ScenarioController(ScenarioRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Scenario> all() {
        return repo.findAll();
    }

    @GetMapping("/random")
    public ResponseEntity<Scenario> random() {
        List<Scenario> all = repo.findAll();
        if (all.isEmpty()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(all.get(new Random().nextInt(all.size())));
    }
}