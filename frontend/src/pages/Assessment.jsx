import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ScenarioView from "../components/ScenarioView";

export default function Assessment() {
  const { type } = useParams();
  const key = type === "post" ? "post" : "pre";
  const [scenario, setScenario] = useState(null);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const message = async (res, fallback) => (await res.json().catch(() => ({}))).error || fallback;

  const refresh = () =>
    Promise.all([
      fetch(`/api/assessment/${type}/next`).then(async (res) => {
        if (res.status === 204) return null;
        if (!res.ok) throw new Error(await message(res, "Could not load the test"));
        return res.json();
      }),
      fetch("/api/assessment/status").then((res) => res.json()),
    ])
      .then(([sc, st]) => {
        setScenario(sc);
        setStatus(st[key]);
      })
      .catch((e) => setError(e.message));

  useEffect(() => {
    refresh();
  }, [type]);

  const submit = (phishing) => {
    setBusy(true);
    fetch(`/api/assessment/${type}/answers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenarioId: scenario.id, phishing }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(await message(res, "Could not save the answer"));
      })
      .then(refresh)
      .catch((e) => setError(e.message))
      .finally(() => setBusy(false));
  };

  return (
    <>
      <header className="topbar">
        <h1 className="brand">PhishQuest</h1>
        <Link to="/">Back to the game</Link>
      </header>
      <h2>{key === "post" ? "Post-test" : "Pre-test"}</h2>

      {error && <p className="error" role="alert">{error}</p>}

      {status && !scenario && !error && (
        <p>Test complete. You got {status.score} of {status.total} right.</p>
      )}

      {status && scenario && (
        <>
          <p className="stats">
            <span>Question <strong>{status.answered + 1}</strong> of {status.total}</span>
            <span>No feedback is shown during the test.</span>
          </p>
          <ScenarioView scenario={scenario} />
          <p>Is this message phishing or safe?</p>
          <div className="actions">
            <button className="btn" aria-disabled={busy} onClick={() => submit(true)}>Phishing</button>
            <button className="btn" aria-disabled={busy} onClick={() => submit(false)}>Safe</button>
          </div>
        </>
      )}
    </>
  );
}