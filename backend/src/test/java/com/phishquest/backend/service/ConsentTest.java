package com.phishquest.backend.service;

import com.phishquest.backend.model.AppUser;
import com.phishquest.backend.repository.*;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class ConsentTest {

    @Test
    void noTestQuestionsWithoutConsent() {
        UserRepository users = mock(UserRepository.class);
        AppUser user = mock(AppUser.class); // no participant code
        when(users.findByUsername("asha")).thenReturn(Optional.of(user));
        AssessmentService service = new AssessmentService(
                mock(ScenarioRepository.class), mock(AssessmentAnswerRepository.class), users, mock(AttemptRepository.class));

        assertThrows(IllegalStateException.class, () -> service.next("asha", "PRE"));
    }
}