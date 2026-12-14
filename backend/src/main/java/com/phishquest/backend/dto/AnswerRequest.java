// dto/AnswerRequest.java
package com.phishquest.backend.dto;

public record AnswerRequest(Long scenarioId, boolean phishing) {}