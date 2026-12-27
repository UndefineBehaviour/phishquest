package com.phishquest.backend.controller;

import com.phishquest.backend.dto.AnswerRequest;
import com.phishquest.backend.dto.ScenarioDto;
import com.phishquest.backend.service.ScenarioService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.core.Authentication;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

class OneAnswerTest {

    @Test
    void anIssuedCaseCanBeAnsweredOnlyOnce() {
        ScenarioService service = mock(ScenarioService.class);
        Authentication auth = mock(Authentication.class);
        when(auth.getName()).thenReturn("asha");
        when(service.nextScenario("asha")).thenReturn(Optional.of(
                new ScenarioDto(1L, "SMS", 1, "t", "s", null, null, "c")));
        ScenarioController controller = new ScenarioController(service);
        MockHttpSession session = new MockHttpSession();
        AnswerRequest answer = new AnswerRequest(1L, true);

        controller.next(auth, session);
        controller.answer(answer, auth, session);

        assertEquals(409, controller.answer(answer, auth, session).getStatusCode().value());
        verify(service, times(1)).evaluate(answer, "asha");
    }
}