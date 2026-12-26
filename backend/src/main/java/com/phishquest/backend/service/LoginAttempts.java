package com.phishquest.backend.service;

import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AuthenticationFailureBadCredentialsEvent;
import org.springframework.security.authentication.event.AuthenticationSuccessEvent;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

// In memory: counts reset when the server restarts.
@Component
public class LoginAttempts {

    private record Failures(int count, Instant last) {}

    private static final int LIMIT = 5;
    private static final Duration LOCK = Duration.ofMinutes(15);
    private final Map<String, Failures> failures = new ConcurrentHashMap<>();

    public boolean isLocked(String username) {
        Failures f = failures.get(key(username));
        return f != null && f.count() >= LIMIT && recent(f);
    }

    public void failed(String username) {
        failures.merge(key(username), new Failures(1, Instant.now()),
                (old, one) -> recent(old) ? new Failures(old.count() + 1, one.last()) : one);
    }

    public void succeeded(String username) {
        failures.remove(key(username));
    }

    @EventListener
    void onFailure(AuthenticationFailureBadCredentialsEvent e) {
        failed(e.getAuthentication().getName());
    }

    @EventListener
    void onSuccess(AuthenticationSuccessEvent e) {
        succeeded(e.getAuthentication().getName());
    }

    private static boolean recent(Failures f) {
        return f.last().plus(LOCK).isAfter(Instant.now());
    }

    private static String key(String username) {
        return username.toLowerCase(Locale.ROOT);
    }
}