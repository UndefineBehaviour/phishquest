import { useEffect, useState } from "react";

export default function Play({ user, onLogout }) {
  const [scenario, setScenario] = useState(null);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [error, setError] = useState("");

  const loadScenario = () => {
    setResult(null);
    setError("");
    fetch("/api/scenarios/random")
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
        }
      });
  }, []);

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
      })
      .catch((e) => setError(e.message));
  };

  const logout = () => {
    fetch("/api/auth/logout", { method: "POST" }).finally(onLogout);
  };

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif", textAlign: "left" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>PhishQuest</h1>
        <div>
          {user.username} ({user.role}){" "}
          <button onClick={logout}>Log out</button>
        </div>
      </div>
      <p>Score: {score} | Answered: {answered}</p>

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {!scenario && !error && <p>Loading...</p>}

      {scenario && (
        <>
          <h3>{scenario.type} · Level {scenario.difficulty} · {scenario.title}</h3>
          <pre style={{ whiteSpace: "pre-wrap", background: "#f4f4f4", color: "#222", padding: "1rem" }}>
            {scenario.content}
          </pre>

          {!result ? (
            <>
              <button onClick={() => submit(true)}>Phishing</button>{" "}
              <button onClick={() => submit(false)}>Safe</button>
            </>
          ) : (
            <>
              <p>
                <strong>{result.correct ? `Correct! +${result.points}` : "Not quite."}</strong>{" "}
                This was {result.phishing ? "a phishing attempt." : "a safe message."}
              </p>
              <p>{result.explanation}</p>
              {result.redFlags.length > 0 && (
                <ul>
                  {result.redFlags.map((f) => (
                    <li key={f.label}><strong>{f.label}:</strong> {f.explanation}</li>
                  ))}
                </ul>
              )}
              <button onClick={loadScenario}>Next scenario</button>
            </>
          )}
        </>
      )}
    </div>
  );
}