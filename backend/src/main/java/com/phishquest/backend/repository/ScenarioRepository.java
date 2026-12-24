package com.phishquest.backend.repository;

import com.phishquest.backend.model.Scenario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ScenarioRepository extends JpaRepository<Scenario, Long> {
    boolean existsByTitle(String title);
    boolean existsByTitleAndIdNot(String title, Long id);
    long countByPool(String pool);
    List<Scenario> findByPoolOrderByIdAsc(String pool);

    @Query("select s from Scenario s where (s.pool is null or s.pool = 'PLAY') and (s.retired is null or s.retired = false)")
    List<Scenario> findPlayable();
}