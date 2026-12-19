package com.phishquest.backend.dto;

import java.util.List;

public record DashboardDto(long players, long answers,
                           List<CategoryStat> byCategory,
                           List<MissedScenario> mostMissed,
                           long preTotal, long postTotal,
                           List<ParticipantResult> participants,
                           StudySummary study) {

    public record CategoryStat(String category, long answers, long correct) {}

    public record MissedScenario(Long id, String title, String category, long attempts, long misses) {}

    public record ParticipantResult(String username, long preAnswered, long preCorrect,
                                    long postAnswered, long postCorrect) {}

    public record CategoryChange(String category, long preCorrect, long preAnswers,
                                 long postCorrect, long postAnswers) {}

    public record StudySummary(long completedBoth, double avgPre, double avgPost,
                               List<CategoryChange> byCategory) {}
}