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

            Scenario s1 = make("EMAIL", 1, "Account will be blocked",
                "From: alerts@safetrust-verify.example\n"
              + "Subject: URGENT - Account blocked in 24 hours\n\n"
              + "Dear customer, your KYC is incomplete. Click "
              + "http://safetrust-verify.example/kyc now or your account will be blocked.",
                true, "This is a phishing email imitating a bank.");
            s1.addRedFlag("Urgent threat", "Scammers create panic so you act before thinking.");
            s1.addRedFlag("Look-alike sender domain", "The domain is not the bank's real domain.");
            s1.addRedFlag("Link asking for KYC", "Banks do not ask you to update KYC through email links.");
            repo.save(s1);

            Scenario s2 = make("EMAIL", 1, "Monthly statement ready",
                "From: statements@safetrustbank.example\n"
              + "Subject: Your monthly statement is ready\n\n"
              + "Your statement is ready. Open the SafeTrust app to view it. "
              + "We never ask for your password or OTP by email.",
                false, "Safe: no urgency, no link, consistent sender domain, and it sends you to the official app.");
            repo.save(s2);

            Scenario s3 = make("SMS", 1, "Courier parcel fee",
                "FastPost: Your parcel is on hold. Pay Rs 25 redelivery fee at "
              + "http://fastpost-redelivery.example/pay or it will be returned.",
                true, "This is a smishing (SMS phishing) message.");
            s3.addRedFlag("Small fee trick", "A tiny fee gets you to enter card or UPI details on a fake page.");
            s3.addRedFlag("Unofficial link", "Real couriers use their official app or website, not random links.");
            s3.addRedFlag("Pressure to act", "The threat of returning the parcel pushes you to hurry.");
            repo.save(s3);

            Scenario s4 = make("SMS", 2, "OTP warning from bank",
                "SafeTrust: Your OTP for Rs 1,200 payment is 482913. "
              + "Do not share this OTP with anyone. If you did not request this, call 1800-XXX-XXXX.",
                false, "Safe: it only informs you, tells you not to share the OTP, and asks for nothing.");
            repo.save(s4);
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