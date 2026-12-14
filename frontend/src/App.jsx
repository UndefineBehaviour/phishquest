import { useEffect, useState } from "react";

export default function App() {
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
        if (!res.ok) throw new Error("No scenario available");
        return res.json();
      })
      .then(setScenario)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadScenario();
  }, []);

  const submit = (phishing) => {
    fetch("/api/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenarioId: scenario.id, phishing }),
    })
      .then((res) => {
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

  if (error) return <p>{error}</p>;
  if (!scenario) return <p>Loading...</p>;

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif", textAlign: "left" }}>
      <h1>PhishQuest</h1>
      <p>Score: {score} | Answered: {answered}</p>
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
          <p><strong>{result.correct ? `Correct! +${result.points}` : "Not quite."}</strong>{" "}
            This was {result.phishing ? "a phishing attempt." : "a safe message."}</p>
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
    </div>
  );
}