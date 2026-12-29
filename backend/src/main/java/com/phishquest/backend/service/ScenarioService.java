package com.phishquest.backend.service;

import com.phishquest.backend.dto.*;
import com.phishquest.backend.model.AppUser;
import com.phishquest.backend.model.Attempt;
import com.phishquest.backend.model.Scenario;
import com.phishquest.backend.repository.AttemptRepository;
import com.phishquest.backend.repository.ScenarioRepository;
import com.phishquest.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Set;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class ScenarioService {

    // Adaptive rule: look at the last 5 answers since the level last changed.
    // The window size 5 is also in the repository method name findTop5...
    private static final int WINDOW = 5;
    private static final int UP_AT = 4;     // 4 of 5 correct (80%) or more: level up
    private static final int DOWN_AT = 2;   // 2 of 5 correct (40%) or fewer: level down
    private static final int MAX_LEVEL = 3;

    private final ScenarioRepository repo;
    private final UserRepository users;
    private final AttemptRepository attempts;
    private final Random random = new Random();
    private static final Set<String> TYPES = Set.of("EMAIL", "SMS", "LOGIN_PAGE", "CHAT");

    public ScenarioService(ScenarioRepository repo, UserRepository users, AttemptRepository attempts) {
        this.repo = repo;
        this.users = users;
        this.attempts = attempts;
    }

    private static int levelOf(AppUser u) {
        return Math.max(1, u.getCurrentLevel());
    }

        @Transactional(readOnly = true)
    public StatsDto stats(String username) {
        int level = users.findByUsername(username).map(ScenarioService::levelOf).orElse(1);
        return new StatsDto(
                attempts.countByUserUsername(username),
                attempts.countByUserUsernameAndCorrectTrue(username),
                attempts.totalPoints(username),
                level);
    }

    @Transactional(readOnly = true)
    public Optional<ScenarioDto> nextScenario(String username) {
        AppUser user = users.findByUsername(username).orElseThrow();
        List<Scenario> playable = repo.findPlayable();
        List<Scenario> atLevel = playable.stream().filter(s -> s.getDifficulty() == levelOf(user)).toList();
        Set<Long> seen = new HashSet<>(attempts.answeredScenarioIds(username));
        List<Scenario> unseen = atLevel.stream().filter(s -> !seen.contains(s.getId())).toList();

        // shortcut: if nothing is unseen at this level the player repeats one; fixed by writing more scenarios
        List<Scenario> pool = !unseen.isEmpty() ? unseen : (!atLevel.isEmpty() ? atLevel : playable);
        if (pool.isEmpty()) return Optional.empty();
        List<String> missed = attempts.findTop20ByUserUsernameOrderByIdDesc(username).stream()
                .filter(a -> !a.isCorrect())
                .map(a -> a.getScenario().getType())
                .toList();
        return Optional.of(ScenarioDto.from(pick(pool, missed, random)));
    }

    static Scenario pick(List<Scenario> pool, List<String> missed, Random random) {
        if (!missed.isEmpty() && random.nextBoolean()) {
            String type = missed.get(random.nextInt(missed.size()));
            List<Scenario> weak = pool.stream().filter(s -> type.equals(s.getType())).toList();
            if (!weak.isEmpty()) pool = weak;
        }
        return pool.get(random.nextInt(pool.size()));
    }

    @Transactional
    public Optional<AnswerResult> evaluate(AnswerRequest req, String username) {
        // only active game cases: never test questions or retired ones
        return repo.findById(req.scenarioId())
                .filter(s -> (s.getPool() == null || "PLAY".equals(s.getPool())) && !s.isRetired())
                .map(s -> {
            boolean correct = s.isPhishing() == req.phishing();
            boolean first = !attempts.existsByUserUsernameAndScenarioId(username, s.getId());
            int points = correct && first ? 10 * s.getDifficulty() : 0;

            AppUser user = users.findByUsername(username).orElseThrow();
            attempts.save(new Attempt(user, s, correct, points));
            int level = adjustLevel(user);

            List<RedFlagDto> flags = s.getRedFlags().stream()
                    .map(f -> new RedFlagDto(f.getLabel(), f.getExplanation()))
                    .toList();
            return new AnswerResult(correct, s.isPhishing(), points, s.getExplanation(), flags, level);
        });
    }

    private int adjustLevel(AppUser user) {
        int level = levelOf(user);
        LocalDateTime since = user.getLevelChangedAt() != null
                ? user.getLevelChangedAt()
                : LocalDateTime.of(2000, 1, 1, 0, 0);

        List<Attempt> recent = attempts.findTop5ByUserAndAnsweredAtAfterOrderByAnsweredAtDesc(user, since);
        if (recent.size() < WINDOW) return level;

        long right = recent.stream().filter(Attempt::isCorrect).count();
        int newLevel = level;
        if (right >= UP_AT && level < MAX_LEVEL) newLevel = level + 1;
        else if (right <= DOWN_AT && level > 1) newLevel = level - 1;

        if (newLevel != level) {
            user.setCurrentLevel(newLevel);
            user.setLevelChangedAt(LocalDateTime.now());
        }
        return newLevel;
    }

    

    @Transactional
    public Map<String, Integer> importScenarios(List<ScenarioImport> items) {
        int added = 0, skipped = 0;
        for (ScenarioImport i : items) {
            String error = check(i);
            if (error != null) throw new IllegalArgumentException(error); // rolls back the whole batch
            if (repo.existsByTitle(i.title())) { skipped++; continue; }

            Scenario s = new Scenario();
            s.setType(i.type());
            s.setDifficulty(i.difficulty());
            s.setTitle(i.title());
            s.setSender(i.sender());
            s.setSubject(i.subject());
            s.setUrl(i.url());
            s.setContent(i.content());
            s.setPhishing(i.phishing());
            s.setExplanation(i.explanation());
            s.setPool(i.pool() == null ? "PLAY" : i.pool());
            if (i.redFlags() != null) i.redFlags().forEach(f -> s.addRedFlag(f.label(), f.explanation()));
            repo.save(s);
            added++;
        }
        return Map.of("added", added, "skipped", skipped);
    }

    static String check(ScenarioImport i) {
        String name = String.valueOf(i.title());
        if (i.type() == null || !TYPES.contains(i.type())) return name + ": type must be EMAIL, SMS, LOGIN_PAGE or CHAT";
        if (i.difficulty() < 1 || i.difficulty() > 3) return name + ": difficulty must be 1, 2 or 3";
        if (blank(i.title()) || blank(i.content())) return name + ": title and content are required";
        if (i.type().equals("EMAIL") && (blank(i.sender()) || blank(i.subject()))) return name + ": email needs sender and subject";
        if ((i.type().equals("SMS") || i.type().equals("CHAT")) && blank(i.sender())) return name + ": needs a sender";
        if (i.type().equals("LOGIN_PAGE") && blank(i.url())) return name + ": login page needs a url";
        if (i.phishing() && (i.redFlags() == null || i.redFlags().isEmpty())) return name + ": a phishing scenario needs red flags";
        if (over(i.sender(), 120) || over(i.subject(), 200) || over(i.url(), 300)) return name + ": sender, subject or url is too long";
        if (i.pool() != null && !Set.of("PLAY", "PRE", "POST").contains(i.pool())) return name + ": pool must be PLAY, PRE or POST";
                if (blank(i.explanation())) return name + ": explanation is required";
        if (i.redFlags() != null && i.redFlags().stream().anyMatch(f -> blank(f.label()) || blank(f.explanation()))){
            return name + ": every red flag needs a label and an explanation";
        }
        return null;
    }

    private static boolean blank(String s) { return s == null || s.isBlank(); }
    private static boolean over(String s, int max) { return s != null && s.length() > max; }

    public List<AttemptRepository.LeaderRow> leaderboard() {
        return attempts.topPlayers();
    }
}