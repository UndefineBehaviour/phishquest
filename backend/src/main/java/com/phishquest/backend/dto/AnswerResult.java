// dto/AnswerResult.java
package com.phishquest.backend.dto;

import java.util.List;

public record AnswerResult(boolean correct, boolean phishing, int points,
                           String explanation, List<RedFlagDto> redFlags) {}