package com.phishquest.backend.dto;

public record AssessmentStatus(String type, long answered, long total, boolean done, long score) {}