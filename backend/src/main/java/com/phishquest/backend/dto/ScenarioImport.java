package com.phishquest.backend.dto;

import java.util.List;

public record ScenarioImport(String type, int difficulty, String title, String sender,
                             String subject, String url, String content, boolean phishing,
                             String explanation, List<RedFlagDto> redFlags, String pool) {}