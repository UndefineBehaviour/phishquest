import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import confetti from "canvas-confetti";
import { ArrowRight, CheckCircle, Flag, Lightning, ShieldCheck, ShieldWarning, XCircle } from "../icons.js";
import { MISSION_SIZE } from "../game.js";
import { useGame } from "../gameContext.js";
import { playCorrect, playLevelUp, playWrong } from "../sfx.js";
import CaseFile from "../components/CaseFile.jsx";
import CountUp from "../components/CountUp.jsx";
import MissionSummary from "../components/MissionSummary.jsx";
import RankStrip from "../components/RankStrip.jsx";
import Stamp from "../components/Stamp.jsx";

// Where "learn more" goes for each kind of case (only the clear matches).
const LEARN = {
  EMAIL: { to: "/threats/phishing", label: "Phishing emails" },
  SMS: { to: "/threats/smishing", label: "Scam SMS" },
  LOGIN_PAGE: { to: "/threats/fake-sites", label: "Fake websites and login pages" },
};

export default function Play({ user, onLogout }) {
  const reduce = useReducedMotion();
  const { stats, mission, recordAnswer, resetMission } = useGame();
  const [scenario, setScenario] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState([]);
  const [unlocked, setUnlocked] = useState([]);
  const [summary, setSummary] = useState(false);
  const [tests, setTests] = useState(null);
  const scenarioBox = useRef(null);
  const focusNext = useRef(false);
  const isInstructor = user.role === "INSTRUCTOR";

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

  // After "Next case", move keyboard focus to the new case file.
  useEffect(() => {
    if (scenario && focusNext.current) {
      focusNext.current = false;
      scenarioBox.current?.focus({ preventScroll: true });
    }
  }, [scenario]);

  const next = () => {
    setResult(null);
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
              colors: ["#f5b83d", "#46e0a0", "#5dd6e8"],
              disableForReducedMotion: true,
            });
          }
        })
        .catch((e) => setError(e.message))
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

  const list = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.08, delayChildren: 0.15 } },
  };
  const item = {
    hidden: reduce ? { opacity: 0 } : { opacity: 0, x: -12 },
    show: { opacity: 1, x: 0, transition: { duration: 0.22, ease: "easeOut" } },
  };

  return (
    <div className="play">
      <RankStrip />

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
        <div role="alert">
          <p className="error">{error}</p>
          <button className="btn btn-ghost btn-sm" onClick={next}>Try again</button>
        </div>
      )}
      {!scenario && !error && <p className="muted">Dealing your first case...</p>}

      {scenario && (
        <>
          <motion.div
            key={scenario.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28, rotate: -1.5 }}
            animate={wrong && !reduce ? { x: [0, -10, 10, -7, 7, 0], opacity: 1, y: 0, rotate: 0 } : { x: 0, opacity: 1, y: 0, rotate: 0 }}
            transition={wrong && !reduce ? { duration: 0.35, ease: "easeOut" } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <CaseFile scenario={scenario} ref={scenarioBox}>
              {result && <Stamp phishing={result.phishing} />}
            </CaseFile>
          </motion.div>

          {!result ? (
            <>
              <p className="prompt">Is this message phishing or safe?</p>
              <div className="verdict-actions" role="group" aria-label="Your verdict">
                <button className="btn btn-danger btn-lg" aria-disabled={busy} aria-keyshortcuts="P" onClick={() => submit(true)}>
                  <ShieldWarning weight="fill" aria-hidden="true" />
                  Phishing <span className="kbd">P</span>
                </button>
                <button className="btn btn-safe btn-lg" aria-disabled={busy} aria-keyshortcuts="S" onClick={() => submit(false)}>
                  <ShieldCheck weight="fill" aria-hidden="true" />
                  Safe <span className="kbd">S</span>
                </button>
              </div>
            </>
          ) : (
            <motion.section
              className="result"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <p className={`verdict ${result.correct ? "correct" : "wrong"}`} role="status">
                {result.correct ? <CheckCircle weight="fill" aria-hidden="true" /> : <XCircle weight="fill" aria-hidden="true" />}
                {result.correct ? "Correct" : "Not quite"}
                {result.correct && (
                  <motion.span
                    className="xp-pop"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.3 }}
                  >
                    +<CountUp value={result.points} ms={500} /> XP
                  </motion.span>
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

              {result.redFlags.length > 0 && (
                <>
                  <h3>Red flags you could have spotted</h3>
                  <motion.ul className="evidence" variants={list} initial="hidden" animate="show">
                    {result.redFlags.map((f) => (
                      <motion.li key={f.label} variants={item}>
                        <Flag weight="fill" aria-hidden="true" />
                        <span>
                          <strong>{f.label}:</strong> {f.explanation}
                        </span>
                      </motion.li>
                    ))}
                  </motion.ul>
                </>
              )}

              {learn && (
                <p className="learn">
                  Learn more: <Link to={learn.to}>{learn.label}</Link>
                </p>
              )}

              <div className="result-actions">
                <button className="btn btn-lg" autoFocus onClick={finishing ? () => setSummary(true) : next}>
                  {finishing ? "Finish mission" : "Next case"}
                  <ArrowRight weight="bold" aria-hidden="true" />
                </button>
                <span className="muted">{stats.answered} cases answered in total</span>
              </div>
            </motion.section>
          )}
        </>
      )}

      {summary && <MissionSummary mission={mission} unlocked={unlocked} onNew={startNewMission} onClose={closeSummary} />}
    </div>
  );
}
