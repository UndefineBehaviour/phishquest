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
                "alerts@safetrust-verify.example", "URGENT - Account blocked in 24 hours", null,
                "Dear customer, your KYC is incomplete. Click http://safetrust-verify.example/kyc "
              + "now or your account will be blocked.",
                true, "This is a phishing email imitating a bank.");
            s1.addRedFlag("Urgent threat", "Scammers create panic so you act before thinking.");
            s1.addRedFlag("Look-alike sender domain", "The domain is not the bank's real domain.");
            s1.addRedFlag("Link asking for KYC", "Banks do not ask you to update KYC through email links.");
            repo.save(s1);

            repo.save(make("EMAIL", 1, "Monthly statement ready",
                "statements@safetrustbank.example", "Your monthly statement is ready", null,
                "Your statement is ready. Open the SafeTrust app to view it. "
              + "We never ask for your password or OTP by email.",
                false, "Safe: no urgency, no link, consistent sender domain, and it sends you to the official app."));

            Scenario s3 = make("SMS", 1, "Courier parcel fee",
                "+91 98XXX XX012", null, null,
                "FastPost: Your parcel is on hold. Pay Rs 25 redelivery fee at "
              + "http://fastpost-redelivery.example/pay or it will be returned.",
                true, "This is a smishing (SMS phishing) message.");
            s3.addRedFlag("Small fee trick", "A tiny fee gets you to enter card or UPI details on a fake page.");
            s3.addRedFlag("Unofficial link", "Real couriers use their official app or website, not random links.");
            s3.addRedFlag("Pressure to act", "The threat of returning the parcel pushes you to hurry.");
            s3.addRedFlag("Ordinary mobile number", "Companies send alerts from registered sender IDs, not personal numbers.");
            repo.save(s3);

            repo.save(make("SMS", 2, "OTP warning from bank",
                "VK-SAFETR", null, null,
                "SafeTrust: Your OTP for Rs 1,200 payment is 482913. "
              + "Do not share this OTP with anyone. If you did not request this, call 1800-XXX-XXXX.",
                false, "Safe: it only informs you, tells you not to share the OTP, and asks for nothing."));

            // LOGIN_PAGE content: first line is the page heading, each next line is a form field label.
            Scenario s5 = make("LOGIN_PAGE", 2, "NetBanking sign-in page",
                null, null, "http://safetrust.netbanking-login.example/signin",
                "Sign in to SafeTrust NetBanking\nUser ID\nPassword\nATM PIN",
                true, "This is a fake login page built to steal your credentials.");
            s5.addRedFlag("Not HTTPS", "The address starts with http, so the connection is not encrypted. Banks use https.");
            s5.addRedFlag("Look-alike domain", "The real domain is the part just before .example. Here it is netbanking-login.example, and safetrust is only a prefix.");
            s5.addRedFlag("Asks for your ATM PIN", "A bank sign-in page never needs your ATM PIN.");
            repo.save(s5);

            // CHAT content: one line per message, starting with "Them:" or "You:".
            Scenario s6 = make("CHAT", 3, "Work-from-home job offer",
                "BrightPath Careers (HR)", null, null,
                "Them: Hi! We reviewed your profile. Part-time job, Rs 3,000 per day from home.\n"
              + "You: What is the work?\n"
              + "Them: Just like and rate videos. First, pay Rs 500 registration to activate your account.\n"
              + "You: Is it refundable?\n"
              + "Them: Yes, refunded with your first payout. Pay on UPI now, slots are limited.",
                true, "This is an advance-fee job scam.");
            s6.addRedFlag("Pay to get a job", "Real employers never charge a registration fee.");
            s6.addRedFlag("Too much pay for easy work", "High pay for simple tasks is bait.");
            s6.addRedFlag("Pressure to pay now", "Limited slots push you to pay before you check.");
            repo.save(s6);
        };
    }

    private static Scenario make(String type, int difficulty, String title, String sender,
                                 String subject, String url, String content,
                                 boolean phishing, String explanation) {
        Scenario s = new Scenario();
        s.setType(type);
        s.setDifficulty(difficulty);
        s.setTitle(title);
        s.setSender(sender);
        s.setSubject(subject);
        s.setUrl(url);
        s.setContent(content);
        s.setPhishing(phishing);
        s.setExplanation(explanation);
        return s;
    }
}