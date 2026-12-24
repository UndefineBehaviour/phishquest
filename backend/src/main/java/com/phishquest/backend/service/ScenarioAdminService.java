package com.phishquest.backend.service;

import com.phishquest.backend.dto.AdminScenario;
import com.phishquest.backend.dto.RedFlagDto;
import com.phishquest.backend.dto.ScenarioImport;
import com.phishquest.backend.model.Scenario;
import com.phishquest.backend.repository.ScenarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Game cases only. Pre-test and post-test questions stay fixed so the study stays comparable.
@Service
public class ScenarioAdminService {

    private final ScenarioRepository repo;

    public ScenarioAdminService(ScenarioRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<AdminScenario> list() {
        return repo.findAll().stream().filter(ScenarioAdminService::isGameCase).map(ScenarioAdminService::toDto).toList();
    }

    @Transactional
    public AdminScenario create(ScenarioImport in) {
        validate(in);
        if (repo.existsByTitle(in.title())) throw new IllegalArgumentException("That title is already used");
        return save(new Scenario(), in);
    }

    @Transactional
    public AdminScenario update(Long id, ScenarioImport in) {
        validate(in);
        Scenario s = find(id);
        if (repo.existsByTitleAndIdNot(in.title(), id)) throw new IllegalArgumentException("That title is already used");
        return save(s, in);
    }

    @Transactional
    public AdminScenario setRetired(Long id, boolean retired) {
        Scenario s = find(id);
        s.setRetired(retired);
        return toDto(s);
    }

    private static void validate(ScenarioImport in) {
        String error = ScenarioService.check(in);
        if (error != null) throw new IllegalArgumentException(error);
    }

    private Scenario find(Long id) {
        return repo.findById(id).filter(ScenarioAdminService::isGameCase)
                .orElseThrow(() -> new IllegalArgumentException("Scenario not found"));
    }

    private AdminScenario save(Scenario s, ScenarioImport in) {
        s.setType(in.type());
        s.setDifficulty(in.difficulty());
        s.setTitle(in.title());
        s.setSender(in.sender());
        s.setSubject(in.subject());
        s.setUrl(in.url());
        s.setContent(in.content());
        s.setPhishing(in.phishing());
        s.setExplanation(in.explanation());
        s.getRedFlags().clear();
        if (in.phishing() && in.redFlags() != null) {
            in.redFlags().forEach(f -> s.addRedFlag(f.label(), f.explanation()));
        }
        return toDto(repo.save(s));
    }

    private static boolean isGameCase(Scenario s) {
        return s.getPool() == null || "PLAY".equals(s.getPool());
    }

    private static AdminScenario toDto(Scenario s) {
        List<RedFlagDto> flags = s.getRedFlags().stream()
                .map(f -> new RedFlagDto(f.getLabel(), f.getExplanation())).toList();
        return new AdminScenario(s.getId(), s.isRetired(), new ScenarioImport(s.getType(), s.getDifficulty(),
                s.getTitle(), s.getSender(), s.getSubject(), s.getUrl(), s.getContent(), s.isPhishing(),
                s.getExplanation(), flags, "PLAY"));
    }
}
