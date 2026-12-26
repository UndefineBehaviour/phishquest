package com.phishquest.backend.service;

import com.phishquest.backend.dto.DashboardDto;
import com.phishquest.backend.model.AssessmentAnswer;
import com.phishquest.backend.model.Attempt;
import com.phishquest.backend.model.Scenario;
import com.phishquest.backend.repository.AssessmentAnswerRepository;
import com.phishquest.backend.repository.AttemptRepository;
import com.phishquest.backend.repository.ScenarioRepository;
import com.phishquest.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private static final List<String> CATEGORIES = List.of("EMAIL", "SMS", "LOGIN_PAGE", "CHAT");

    private final AttemptRepository attempts;
    private final AssessmentAnswerRepository assessment;
    private final ScenarioRepository scenarios;
    private final UserRepository users;

    public DashboardService(AttemptRepository attempts, AssessmentAnswerRepository assessment,
                            ScenarioRepository scenarios, UserRepository users) {
        this.attempts = attempts;
        this.assessment = assessment;
        this.scenarios = scenarios;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public DashboardDto build() {
        // ----- game answers (players only) -----
        List<Attempt> game = attempts.findAllForDashboard().stream()
                .filter(a -> "PLAYER".equals(a.getUser().getRole()))
                .toList();

        List<DashboardDto.CategoryStat> byCategory = CATEGORIES.stream().map(c -> {
            List<Attempt> in = game.stream().filter(a -> c.equals(a.getScenario().getType())).toList();
            return new DashboardDto.CategoryStat(c, in.size(), in.stream().filter(Attempt::isCorrect).count());
        }).toList();

        Map<Long, List<Attempt>> perScenario = game.stream()
                .collect(Collectors.groupingBy(a -> a.getScenario().getId()));
        List<DashboardDto.MissedScenario> missed = perScenario.values().stream().map(list -> {
                    Scenario s = list.get(0).getScenario();
                    long misses = list.stream().filter(a -> !a.isCorrect()).count();
                    return new DashboardDto.MissedScenario(s.getId(), s.getTitle(), s.getType(), list.size(), misses);
                })
                .filter(m -> m.misses() > 0)
                .sorted(Comparator.comparingLong(DashboardDto.MissedScenario::misses).reversed()
                        .thenComparingLong(DashboardDto.MissedScenario::attempts))
                .limit(5)
                .toList();

        // ----- pre/post tests (players only) -----
        long preTotal = scenarios.countByPool("PRE");
        long postTotal = scenarios.countByPool("POST");
        List<AssessmentAnswer> tests = assessment.findAllForDashboard().stream()
                                .filter(a -> "PLAYER".equals(a.getUser().getRole()) && a.getUser().getParticipantCode() != null)
                .toList();

        Map<String, List<AssessmentAnswer>> perUser = tests.stream()
                .collect(Collectors.groupingBy(a -> a.getUser().getParticipantCode(), TreeMap::new, Collectors.toList()));

        List<DashboardDto.ParticipantResult> participants = perUser.entrySet().stream().map(e -> {
            List<AssessmentAnswer> pre = e.getValue().stream().filter(a -> "PRE".equals(a.getTestType())).toList();
            List<AssessmentAnswer> post = e.getValue().stream().filter(a -> "POST".equals(a.getTestType())).toList();
            return new DashboardDto.ParticipantResult(e.getKey(),
                    pre.size(), pre.stream().filter(AssessmentAnswer::isCorrect).count(),
                    post.size(), post.stream().filter(AssessmentAnswer::isCorrect).count());
        }).toList();

        // only players who finished BOTH tests count towards the comparison
        Set<String> done = participants.stream()
                .filter(p -> preTotal > 0 && postTotal > 0
                        && p.preAnswered() == preTotal && p.postAnswered() == postTotal)
                .map(DashboardDto.ParticipantResult::username)
                .collect(Collectors.toSet());

        double avgPre = participants.stream().filter(p -> done.contains(p.username()))
                .mapToLong(DashboardDto.ParticipantResult::preCorrect).average().orElse(0);
        double avgPost = participants.stream().filter(p -> done.contains(p.username()))
                .mapToLong(DashboardDto.ParticipantResult::postCorrect).average().orElse(0);

        List<DashboardDto.CategoryChange> change = CATEGORIES.stream().map(c -> {
            List<AssessmentAnswer> mine = tests.stream()
                    .filter(a -> done.contains(a.getUser().getParticipantCode()) && c.equals(a.getScenario().getType()))
                    .toList();
            long preN = mine.stream().filter(a -> "PRE".equals(a.getTestType())).count();
            long preOk = mine.stream().filter(a -> "PRE".equals(a.getTestType()) && a.isCorrect()).count();
            long postN = mine.stream().filter(a -> "POST".equals(a.getTestType())).count();
            long postOk = mine.stream().filter(a -> "POST".equals(a.getTestType()) && a.isCorrect()).count();
            return new DashboardDto.CategoryChange(c, preOk, preN, postOk, postN);
        }).toList();

        return new DashboardDto(users.countByRole("PLAYER"), game.size(), byCategory, missed,
                preTotal, postTotal, participants,
                new DashboardDto.StudySummary(done.size(), avgPre, avgPost, change));
    }
}