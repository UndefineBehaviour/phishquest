package com.phishquest.backend.controller;

import com.phishquest.backend.dto.AdminScenario;
import com.phishquest.backend.dto.ScenarioImport;
import com.phishquest.backend.service.ScenarioAdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

// Protected by the /api/instructor/** rule in SecurityConfig.
@RestController
@RequestMapping("/api/instructor/scenarios")
public class ScenarioAdminController {

    private final ScenarioAdminService service;

    public ScenarioAdminController(ScenarioAdminService service) {
        this.service = service;
    }

    @GetMapping
    public List<AdminScenario> list() {
        return service.list();
    }

    @PostMapping
    public AdminScenario create(@RequestBody ScenarioImport in) {
        return service.create(in);
    }

    @PutMapping("/{id}")
    public AdminScenario update(@PathVariable Long id, @RequestBody ScenarioImport in) {
        return service.update(id, in);
    }

    @PutMapping("/{id}/retired")
    public AdminScenario retire(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        return service.setRetired(id, Boolean.TRUE.equals(body.get("retired")));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<Map<String, String>> badRequest(IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
}
