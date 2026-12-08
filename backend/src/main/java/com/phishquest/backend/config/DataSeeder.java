package com.phishquest.backend.config;

import com.phishquest.backend.model.Scenario;
import com.phishquest.backend.repository.ScenarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seed(ScenarioRepository repo) {
        return args -> {
            if (repo.count() > 0) return;

            repo.save(make("EMAIL", 1, "Account will be blocked",
                "From: alerts@safetrust-verify.example\n"
              + "Subject: URGENT - Account blocked in 24 hours\n\n"
              + "Dear customer, your KYC is incomplete. Click "
              + "http://safetrust-verify.example/kyc now or your account will be blocked.",
                true,
                "Red flags: urgent threat, sender domain does not match the real bank, "
              + "and a link asking you to update KYC."));

            repo.save(make("EMAIL", 1, "Monthly statement ready",
                "From: statements@safetrustbank.example\n"
              + "Subject: Your monthly statement is ready\n\n"
              + "Your statement is ready. Open the SafeTrust app to view it. "
              + "We never ask for your password or OTP by email.",
                false,
                "Safe: no urgency, no link, consistent sender domain, and it directs you "
              + "to the official app."));
        };
    }

    private static Scenario make(String type, int difficulty, String title,
                                 String content, boolean phishing, String explanation) {
        Scenario s = new Scenario();
        s.setType(type);
        s.setDifficulty(difficulty);
        s.setTitle(title);
        s.setContent(content);
        s.setPhishing(phishing);
        s.setExplanation(explanation);
        return s;
    }
}