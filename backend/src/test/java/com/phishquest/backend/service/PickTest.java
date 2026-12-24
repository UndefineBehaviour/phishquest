package com.phishquest.backend.service;

import com.phishquest.backend.model.Scenario;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Random;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertTrue;

class PickTest {

    @Test
    void favoursTheMissedCategory() {
        Scenario email = new Scenario();
        email.setType("EMAIL");
        Scenario sms = new Scenario();
        sms.setType("SMS");
        Random random = new Random(1);

        long smsPicks = IntStream.range(0, 1000)
                .filter(i -> ScenarioService.pick(List.of(email, sms), List.of("SMS"), random) == sms)
                .count();

        assertTrue(smsPicks > 650); // about 750 expected, 500 without weighting
    }
}