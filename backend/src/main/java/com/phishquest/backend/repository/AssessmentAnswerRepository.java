package com.phishquest.backend.repository;

import com.phishquest.backend.model.AssessmentAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AssessmentAnswerRepository extends JpaRepository<AssessmentAnswer, Long> {

    void deleteByUserUsername(String username);
    long countByUserUsernameAndTestType(String username, String testType);

    long countByUserUsernameAndTestTypeAndCorrectTrue(String username, String testType);

    @Query("select a from AssessmentAnswer a join fetch a.user join fetch a.scenario")
    List<AssessmentAnswer> findAllForDashboard();

    @Query("select a.scenario.id from AssessmentAnswer a where a.user.username = :u and a.testType = :t")
    List<Long> answeredIds(@Param("u") String u, @Param("t") String t);
}