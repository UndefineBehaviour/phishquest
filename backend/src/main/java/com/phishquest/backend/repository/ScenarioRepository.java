package com.phishquest.backend.repository;

import com.phishquest.backend.model.Scenario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ScenarioRepository extends JpaRepository<Scenario, Long> {
    List<Scenario> findByDifficulty(int difficulty);
    boolean existsByTitle(String title);
}