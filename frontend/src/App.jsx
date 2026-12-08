import { useEffect, useState } from "react";

export default function App() {
  const [scenario, setScenario] = useState(null);
  const [answer, setAnswer] = useState(null); // true = player says "phishing"
  const [error, setError] = useState("");

  const loadScenario = () => {
    setAnswer(null);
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

  if (error) return <p>{error}</p>;
  if (!scenario) return <p>Loading...</p>;

  const correct = answer === scenario.phishing;

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>PhishQuest</h1>
      <h3>{scenario.title}</h3>
      <pre style={{ whiteSpace: "pre-wrap", background: "#f4f4f4", padding: "1rem" }}>
        {scenario.content}
      </pre>

      {answer === null ? (
        <>
          <button onClick={() => setAnswer(true)}>Phishing</button>{" "}
          <button onClick={() => setAnswer(false)}>Safe</button>
        </>
      ) : (
        <>
          <p><strong>{correct ? "Correct!" : "Not quite."}</strong></p>
          <p>{scenario.explanation}</p>
          <button onClick={loadScenario}>Next scenario</button>
        </>
      )}
    </div>
  );
}