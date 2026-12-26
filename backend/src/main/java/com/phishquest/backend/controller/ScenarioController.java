package com.phishquest.backend.controller;

import com.phishquest.backend.dto.*;
import com.phishquest.backend.service.ScenarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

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
    public ResponseEntity<ScenarioDto> next(Authentication auth, HttpSession session) {
        return service.nextScenario(auth.getName())
                .map(dto -> {
                    issued(session).add(dto.id());
                    return ResponseEntity.ok(dto);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/answers")
    public ResponseEntity<AnswerResult> answer(@RequestBody AnswerRequest req, Authentication auth,
                                               HttpSession session) {
        // each issued case can be answered once
        if (!issued(session).remove(req.scenarioId())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        return service.evaluate(req, auth.getName())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @SuppressWarnings("unchecked")
    private static synchronized Set<Long> issued(HttpSession session) {
        Set<Long> ids = (Set<Long>) session.getAttribute("issued");
        if (ids == null) {
            ids = ConcurrentHashMap.newKeySet();
            session.setAttribute("issued", ids);
        }
        return ids;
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