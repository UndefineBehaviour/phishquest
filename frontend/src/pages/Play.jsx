import { useEffect, useRef, useState } from "react";
import ScenarioView from "../components/ScenarioView";
import {Link} from "react-router-dom";

function TestLink({ t, to, locked }) {
  if (t.total === 0) return "not available";
  if (t.done) return `done, ${t.score} of ${t.total}`;
  if (locked) return "after the pre-test";
  return <Link to={to}>{t.answered > 0 ? "continue" : "start"}</Link>;
}



export default function Play({ user, onLogout }) {
  const [scenario, setScenario] = useState(null);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [level, setLevel] = useState(1);
  const [levelNote, setLevelNote] = useState("");
  const [error, setError] = useState("");
  const [tests, setTests] = useState(null);
  const scenarioBox = useRef(null);
  const focusNext = useRef(false);

  const loadScenario = () => {
    setResult(null);
    setError("");
    fetch("/api/scenarios/next")
      .then((res) => {
        if (res.status === 401) { onLogout(); throw new Error("Session expired"); }
        if (!res.ok) throw new Error("No scenario available");
        return res.json();
      })
      .then(setScenario)
      .catch((e) => setError(e.message));
  };

    useEffect(() => {
    loadScenario();
    fetch("/api/stats/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((s) => {
        if (s) {
          setScore(s.points);
          setAnswered(s.answered);
          setLevel(s.level);
        }
      });
    fetch("/api/assessment/status")
      .then((res) => (res.ok ? res.json() : null))
      .then(setTests);
  }, []);

    useEffect(() => {
    if (scenario && focusNext.current) {
      focusNext.current = false;
      scenarioBox.current?.focus();
    }
  }, [scenario]);

  const submit = (phishing) => {
    fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenarioId: scenario.id, phishing }),
    })
      .then((res) => {
        if (res.status === 401) { onLogout(); throw new Error("Session expired"); }
        if (!res.ok) throw new Error("Could not submit answer");
        return res.json();
      })
      .then((r) => {
        setResult(r);
        setScore((s) => s + r.points);
        setAnswered((n) => n + 1);
        if (r.level > level) setLevelNote(`You moved up to level ${r.level}.`);
        else if (r.level < level) setLevelNote(`Back to level ${r.level} for more practice.`);
        else setLevelNote("");
        setLevel(r.level);
      })
      .catch((e) => setError(e.message));
  };

  const logout = () => {
    fetch("/api/auth/logout", { method: "POST" }).finally(onLogout);
  };

  return (
    <>
      <header className="topbar">
        <h1 className="brand">PhishQuest</h1>
        <div className="who">
          <span>{user.username}, {user.role === "INSTRUCTOR" ? "instructor" : "player"}</span>
                    {user.role === "INSTRUCTOR" && <Link to="/instructor">Dashboard</Link>}
          <button className="btn btn-quiet" onClick={logout}>Log out</button>
        </div>
      </header>

      <p className="stats">
        <span>Level <strong>{level}</strong></span>
        <span>Score <strong>{score}</strong></span>
        <span>Answered <strong>{answered}</strong></span>
      </p>

      {tests && (
        <p className="stats">
          <span>Pre-test: <TestLink t={tests.pre} to="/assessment/pre" /></span>
          <span>Post-test: <TestLink t={tests.post} to="/assessment/post" locked={!tests.pre.done} /></span>
        </p>
      )}

      {error && (
        <>
          <p className="error" role="alert">{error}</p>
          <button className="btn btn-quiet" onClick={loadScenario}>Try again</button>
        </>
      )}
      {!scenario && !error && <p>Loading...</p>}

          
      {scenario && (
        <>
          {!result && <p>Is this message phishing or safe?</p>}
          <ScenarioView scenario={scenario} ref={scenarioBox} />

          {!result ? (
            <div className="actions">
              <button className="btn" onClick={() => submit(true)}>Phishing</button>
              <button className="btn" onClick={() => submit(false)}>Safe</button>
            </div>
          ) : (
            <section className="result">
              <p className={`verdict ${result.correct ? "correct" : "wrong"}`} role="status">
                {result.correct ? `Correct, +${result.points} points` : "Not quite"}
              </p>
              <p>
                This was {result.phishing ? "a phishing attempt" : "a safe message"}: {scenario.title}.
              </p>
              <p>{result.explanation}</p>
              {result.redFlags.length > 0 && (
                <>
                  <h3>Red flags</h3>
                  <ul className="flags">
                    {result.redFlags.map((f) => (
                      <li key={f.label}><strong>{f.label}:</strong> {f.explanation}</li>
                    ))}
                  </ul>
                </>
              )}
              {levelNote && <p><strong>{levelNote}</strong></p>}
              <button className="btn" onClick={() => { focusNext.current = true; loadScenario(); }} autoFocus>Next scenario</button>
            </section>
          )}
        </>
      )}
    </>
  );
}