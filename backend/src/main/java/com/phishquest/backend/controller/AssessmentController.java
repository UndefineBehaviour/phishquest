package com.phishquest.backend.controller;

import com.phishquest.backend.dto.AnswerRequest;
import com.phishquest.backend.dto.AssessmentStatus;
import com.phishquest.backend.dto.ScenarioDto;
import com.phishquest.backend.service.AssessmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/assessment")
public class AssessmentController {

    private final AssessmentService service;

    public AssessmentController(AssessmentService service) {
        this.service = service;
    }

    @GetMapping("/status")
    public Map<String, AssessmentStatus> status(Authentication auth) {
        return Map.of("pre", service.status(auth.getName(), "PRE"),
                      "post", service.status(auth.getName(), "POST"));
    }

    @GetMapping("/{type}/next")
    public ResponseEntity<ScenarioDto> next(@PathVariable String type, Authentication auth) {
        return service.next(auth.getName(), testType(type))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @PostMapping("/{type}/answers")
    public AssessmentStatus answer(@PathVariable String type, @RequestBody AnswerRequest req, Authentication auth) {
        return service.answer(auth.getName(), testType(type), req);
    }

    @PostMapping("/consent")
    public void consent(Authentication auth) {
        service.consent(auth.getName());
    }

    private static String testType(String t) {
        String u = t.toUpperCase();
        if (!u.equals("PRE") && !u.equals("POST")) throw new IllegalArgumentException("Unknown test");
        return u;
    }

    @DeleteMapping("/consent")
    public void withdraw(Authentication auth) {
        service.withdraw(auth.getName());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<Map<String, String>> badRequest(IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    ResponseEntity<Map<String, String>> conflict(IllegalStateException e) {
        return ResponseEntity.status(409).body(Map.of("error", e.getMessage()));
    }
}