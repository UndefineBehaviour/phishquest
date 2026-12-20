import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ShieldCheck, ShieldWarning } from "../icons.js";
import CaseFile from "../components/CaseFile.jsx";
import CountUp from "../components/CountUp.jsx";

export default function Assessment() {
  const { type } = useParams();
  const key = type === "post" ? "post" : "pre";
  const [scenario, setScenario] = useState(null);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const message = async (res, fallback) => (await res.json().catch(() => ({}))).error || fallback;

  const refresh = useCallback(
    () =>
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
          setError("");
        })
        .catch((e) => setError(e.message)),
    [type, key],
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  const submit = (phishing) => {
    if (busy) return;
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
    <div className="assess">
      <h1>{key === "post" ? "Post-test" : "Pre-test"}</h1>
      <p className="assess-note">
        <span>Assessment mode: no feedback and no points until the end.</span>
      </p>

      {error && <p className="error" role="alert">{error}</p>}

      {status && !scenario && !error && (
        <section className="panel">
          <h2>Test complete</h2>
          <p className="score-big">
            <CountUp value={status.score} /> of {status.total}
          </p>
          <p>
            {key === "pre"
              ? "Now play a few missions. When you have practised, come back for the post-test."
              : "Thank you. Your answers help show whether the game improves how people spot scams."}
          </p>
          <Link className="btn" to="/">Back to the game</Link>
        </section>
      )}

      {status && scenario && (
        <>
          <p className="assess-note" role="status">
            <span>
              Question <strong>{status.answered + 1}</strong> of {status.total}
            </span>
          </p>
          <CaseFile scenario={scenario} />
          <p className="prompt">Is this message phishing or safe?</p>
          <div className="verdict-actions" role="group" aria-label="Your verdict">
            <button className="btn btn-danger btn-lg" aria-disabled={busy} onClick={() => submit(true)}>
              <ShieldWarning weight="fill" aria-hidden="true" />
              Phishing
            </button>
            <button className="btn btn-safe btn-lg" aria-disabled={busy} onClick={() => submit(false)}>
              <ShieldCheck weight="fill" aria-hidden="true" />
              Safe
            </button>
          </div>
        </>
      )}
    </div>
  );
}
