package com.phishquest.backend.repository;

import com.phishquest.backend.model.AppUser;
import com.phishquest.backend.model.Attempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface AttemptRepository extends JpaRepository<Attempt, Long> {

    long countByUserUsername(String username);

    long countByUserUsernameAndCorrectTrue(String username);

    @Query("select coalesce(sum(a.points), 0) from Attempt a where a.user.username = :username")
    long totalPoints(@Param("username") String username);

    @Query("select a.scenario.id from Attempt a where a.user.username = :username")
    List<Long> answeredScenarioIds(@Param("username") String username);

    @Query("select a from Attempt a join fetch a.user join fetch a.scenario")
    List<Attempt> findAllForDashboard();

    @Query("select a.scenario.type from Attempt a where a.user.username = :username and a.correct = false")
    List<String> missedTypes(@Param("username") String username);

    List<Attempt> findTop5ByUserAndAnsweredAtAfterOrderByAnsweredAtDesc(AppUser user, LocalDateTime since);

    interface LeaderRow {
        String getUsername();
        long getPoints();
    }

    @Query("select a.user.username as username, sum(a.points) as points from Attempt a "
         + "where a.user.role = 'PLAYER' group by a.user.username "
         + "order by sum(a.points) desc, a.user.username limit 10")
    List<LeaderRow> topPlayers();
}