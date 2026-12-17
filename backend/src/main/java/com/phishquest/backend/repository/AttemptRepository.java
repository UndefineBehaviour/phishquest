package com.phishquest.backend.repository;

import com.phishquest.backend.model.Attempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AttemptRepository extends JpaRepository<Attempt, Long> {

    long countByUserUsername(String username);

    long countByUserUsernameAndCorrectTrue(String username);

    @Query("select coalesce(sum(a.points), 0) from Attempt a where a.user.username = :username")
    long totalPoints(@Param("username") String username);
}