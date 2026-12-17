package com.phishquest.backend.dto;

import com.phishquest.backend.model.Scenario;

public record ScenarioDto(Long id, String type, int difficulty, String title,
                          String sender, String subject, String url, String content) {
    public static ScenarioDto from(Scenario s) {
        return new ScenarioDto(s.getId(), s.getType(), s.getDifficulty(), s.getTitle(),
                s.getSender(), s.getSubject(), s.getUrl(), s.getContent());
    }
}