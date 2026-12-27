package com.phishquest.backend.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LoginAttemptsTest {

    @Test
    void locksAfterFiveFailuresAndResetsOnSuccess() {
        LoginAttempts attempts = new LoginAttempts();
        for (int i = 0; i < 4; i++) attempts.failed("Asha");
        assertFalse(attempts.isLocked("asha"));

        attempts.failed("asha");
        assertTrue(attempts.isLocked("ASHA"));

        attempts.succeeded("asha");
        assertFalse(attempts.isLocked("asha"));
    }
}