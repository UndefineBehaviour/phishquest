package com.phishquest.backend.controller;

import com.phishquest.backend.dto.DashboardDto;
import com.phishquest.backend.dto.ScenarioImport;
import com.phishquest.backend.service.DashboardService;
import com.phishquest.backend.service.ScenarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/instructor")
public class InstructorController {

    private final ScenarioService service;
    private final DashboardService dashboard;

    public InstructorController(ScenarioService service, DashboardService dashboard) {
        this.service = service;
        this.dashboard = dashboard;
    }

    @PostMapping("/scenarios/import")
    public ResponseEntity<?> importScenarios(@RequestBody List<ScenarioImport> items) {
        try {
            return ResponseEntity.ok(service.importScenarios(items));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/dashboard")
    public DashboardDto dashboard() {
        return dashboard.build();
    }
}