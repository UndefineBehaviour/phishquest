import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import confetti from "canvas-confetti";
import { ArrowRight, CheckCircle, Crosshair, Lightning, ShieldCheck, ShieldWarning, Trophy, XCircle } from "../icons.js";
import { OBJECTIVE, TIPS, copyFor } from "../copy.js";
import { MISSION_SIZE } from "../game.js";
import { useGame } from "../gameContext.js";
import { useElapsed } from "../hooks.js";
import { playCorrect, playLevelUp, playWrong } from "../sfx.js";
import { useTheme } from "../theme.js";
import BlueprintShield from "../components/BlueprintShield.jsx";
import CaseHeader from "../components/CaseHeader.jsx";
import CountUp from "../components/CountUp.jsx";
import MissionSummary from "../components/MissionSummary.jsx";
import Panel from "../components/Panel.jsx";
import ProgressStats from "../components/ProgressStats.jsx";
import SimWindow from "../components/SimWindow.jsx";
import Stamp from "../components/Stamp.jsx";

// Where "learn more" goes for each kind of case (only the clear matches).
const LEARN = {
  EMAIL: { to: "/threats/phishing", label: "Phishing emails" },
  SMS: { to: "/threats/smishing", label: "Scam SMS" },
  LOGIN_PAGE: { to: "/threats/fake-sites", label: "Fake websites and login pages" },
};

const label = (w) => (w.extra ? `${w.main} // ${w.extra}` : w.main);

export default function Play({ user, onLogout }) {
  const reduce = useReducedMotion();
  const { theme } = useTheme();
  const words = copyFor(theme);
  const { stats, meta, mission, recordAnswer, resetMission } = useGame();
  const [scenario, setScenario] = useState(null);
  const [result, setResult] = useState(null);
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState([]);
  const [unlocked, setUnlocked] = useState([]);
  const [summary, setSummary] = useState(false);
  const [tests, setTests] = useState(null);
  const scenarioBox = useRef(null);
  const focusNext = useRef(false);
  const isInstructor = user.role === "INSTRUCTOR";
  const seconds = useElapsed(scenario ? scenario.id : 0, Boolean(scenario) && !result);

  const fetchNext = useCallback(
    () =>
      fetch("/api/scenarios/next").then((res) => {
        if (res.status === 401) {
          onLogout();
          throw new Error("Session expired");
        }
        if (!res.ok) throw new Error("No case available right now");
        return res.json();
      }),
    [onLogout],
  );

  useEffect(() => {
    let alive = true;
    fetchNext()
      .then((s) => {
        if (alive) setScenario(s);
      })
      .catch((e) => {
        if (alive) setError(e.message);
      });
    fetch("/api/assessment/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((t) => {
        if (alive) setTests(t);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [fetchNext]);

  // After "Next case", move keyboard focus to the new simulation window.
  useEffect(() => {
    if (scenario && focusNext.current) {
      focusNext.current = false;
      scenarioBox.current?.focus({ preventScroll: true });
    }
  }, [scenario]);

  const next = () => {
    setResult(null);
    setPicked(null);
    setNotes([]);
    setError("");
    focusNext.current = true;
    fetchNext()
      .then(setScenario)
      .catch((e) => setError(e.message));
  };

  const submit = useCallback(
    (phishing) => {
      if (busy || result || !scenario) return;
      setBusy(true);
      setPicked(phishing);
      fetch("/api/answers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenarioId: scenario.id, phishing }),
      })
        .then((res) => {
          if (res.status === 401) {
            onLogout();
            throw new Error("Session expired");
          }
          if (!res.ok) throw new Error("Could not submit your verdict");
          return res.json();
        })
        .then((r) => {
          const p = recordAnswer(r);
          setResult(r);
          setNotes(p.messages);
          if (p.gained.length) setUnlocked((u) => [...u, ...p.gained.map((b) => b.name)]);
          if (r.correct) playCorrect();
          else playWrong();
          if (p.celebrate) {
            playLevelUp();
            confetti({
              particleCount: 90,
              spread: 70,
              startVelocity: 32,
              origin: { y: 0.3 },
              colors: ["#3fd8ff", "#38f29a", "#ffb830"],
              disableForReducedMotion: true,
            });
          }
        })
        .catch((e) => {
          setPicked(null);
          setError(e.message);
        })
        .finally(() => setBusy(false));
    },
    [busy, result, scenario, onLogout, recordAnswer],
  );

  // Keyboard shortcuts: P for phishing, S for safe.
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || summary) return;
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "p" || e.key === "P") submit(true);
      if (e.key === "s" || e.key === "S") submit(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [submit, summary]);

  const startNewMission = () => {
    resetMission();
    setUnlocked([]);
    setSummary(false);
    next();
  };
  const closeSummary = useCallback(() => setSummary(false), []);

  const finishing = mission.count >= MISSION_SIZE;
  const learn = scenario ? LEARN[scenario.type] : null;
  const wrong = Boolean(result) && !result.correct;
  const caseId = scenario ? String(scenario.id).padStart(3, "0") : "";

  const list = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.08, delayChildren: 0.1 } } };
  const item = {
    hidden: reduce ? { opacity: 0 } : { opacity: 0, x: -12 },
    show: { opacity: 1, x: 0, transition: { duration: 0.22, ease: "easeOut" } },
  };

  const answerClass = (isPhishingButton) => {
    if (!result) return "";
    const classes = [];
    if (result.phishing === isPhishingButton) classes.push("is-answer");
    if (picked === isPhishingButton) classes.push("is-picked");
    return classes.join(" ");
  };

  return (
    <div className="play">
      {!isInstructor && tests && tests.pre.total > 0 && !tests.pre.done && (
        <div className="callout">
          <p>
            <strong>Start here:</strong> take the {tests.pre.total}-case pre-test before you play. It has no feedback or points.
          </p>
          <Link className="btn btn-sm" to="/assessment/pre">
            {tests.pre.answered > 0 ? "Continue" : "Start"} pre-test
          </Link>
        </div>
      )}

      {error && (
        <div role="alert" className="callout">
          <p className="error">{error}</p>
          <button className="btn btn-ghost btn-sm" onClick={next}>Try again</button>
        </div>
      )}
      {!scenario && !error && <p className="muted">Dealing your first case...</p>}

      {scenario && (
        <>
          <CaseHeader scenario={scenario} streak={meta.current} seconds={seconds} missionCount={mission.count} />

          <div className="play-grid">
            <Panel className="sandbox" title={words.sandbox(scenario.type, caseId)} icon={Crosshair}>
              <p className="sim-label">{words.sim}</p>
              <motion.div
                key={scenario.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
                animate={wrong && !reduce ? { x: [0, -10, 10, -7, 7, 0], opacity: 1, y: 0 } : { x: 0, opacity: 1, y: 0 }}
                transition={wrong && !reduce ? { duration: 0.35, ease: "easeOut" } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <SimWindow scenario={scenario} ref={scenarioBox}>
                  {result && <Stamp phishing={result.phishing} />}
                </SimWindow>
              </motion.div>

              {result && (
                <motion.section
                  className="flags-box"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                >
                  <h3>{result.redFlags.length > 0 ? words.flags : "No red flags found:"}</h3>
                  {result.redFlags.length > 0 ? (
                    <motion.ul variants={list} initial="hidden" animate="show">
                      {result.redFlags.map((f) => (
                        <motion.li key={f.label} variants={item}>
                          <span className="mark" aria-hidden="true">[!]</span>
                          <span>
                            <strong>{f.label}:</strong> {f.explanation}
                          </span>
                        </motion.li>
                      ))}
                    </motion.ul>
                  ) : (
                    <p>{result.explanation}</p>
                  )}
                </motion.section>
              )}
            </Panel>

            <Panel className="deck" title={words.deck} icon={Trophy}>
              <section className="box">
                <h3>{words.objective}</h3>
                <p>{OBJECTIVE[scenario.type]}</p>
              </section>

              <div className="verdict-actions" role="group" aria-label="Your verdict">
                <button className={`btn btn-danger btn-lg ${answerClass(true)}`} aria-disabled={busy || Boolean(result)} aria-keyshortcuts="P" onClick={() => submit(true)}>
                  <ShieldWarning weight="fill" aria-hidden="true" />
                  <span>{label(words.phish)}</span>
                  <span className="kbd">P</span>
                </button>
                <button className={`btn btn-safe btn-lg ${answerClass(false)}`} aria-disabled={busy || Boolean(result)} aria-keyshortcuts="S" onClick={() => submit(false)}>
                  <ShieldCheck weight="fill" aria-hidden="true" />
                  <span>{label(words.safe)}</span>
                  <span className="kbd">S</span>
                </button>
              </div>

              <section className="box analysis">
                <h3>{words.analysis}</h3>
                {!result ? (
                  <>
                    <p className="tip-head">{words.spot}</p>
                    <ul className={theme === "light" ? "tips checklist" : "tips"} key={scenario.id}>
                      {TIPS[scenario.type].map((t) =>
                        theme === "light" ? (
                          <li key={t}>
                            <label>
                              <input type="checkbox" />
                              <span>{t}</span>
                            </label>
                          </li>
                        ) : (
                          <li key={t}>{t}</li>
                        ),
                      )}
                    </ul>
                  </>
                ) : (
                  <motion.div initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: "easeOut" }}>
                    <p className={`verdict ${result.correct ? "correct" : "wrong"}`} role="status">
                      {result.correct ? <CheckCircle weight="fill" aria-hidden="true" /> : <XCircle weight="fill" aria-hidden="true" />}
                      {result.correct ? "Correct" : "Not quite"}
                      {result.correct && (
                        <span className="xp-pop">
                          +<CountUp value={result.points} ms={500} /> XP
                        </span>
                      )}
                    </p>
                    <p>
                      This was {result.phishing ? "a phishing attempt" : "a safe message"}: {scenario.title}.
                    </p>
                    <p>{result.explanation}</p>
                    {notes.length > 0 && (
                      <ul className="notes">
                        {notes.map((n) => (
                          <li key={n}>
                            <Lightning weight="fill" aria-hidden="true" />
                            {n}
                          </li>
                        ))}
                      </ul>
                    )}
                    {learn && (
                      <p className="learn">
                        Learn more: <Link to={learn.to}>{learn.label}</Link>
                      </p>
                    )}
                  </motion.div>
                )}
                {theme === "light" && !result && <BlueprintShield />}
              </section>

              <section className="box">
                <h3>{words.progress}</h3>
                <ProgressStats
                  action={
                    result ? (
                      <button className="btn" autoFocus onClick={finishing ? () => setSummary(true) : next}>
                        {finishing ? "Finish mission" : "Next case"}
                        <ArrowRight weight="bold" aria-hidden="true" />
                      </button>
                    ) : null
                  }
                />
                <span className="sr-only">{stats.answered} cases answered in total</span>
              </section>
            </Panel>
          </div>
        </>
      )}

      {summary && <MissionSummary mission={mission} unlocked={unlocked} onNew={startNewMission} onClose={closeSummary} />}
    </div>
  );
}
