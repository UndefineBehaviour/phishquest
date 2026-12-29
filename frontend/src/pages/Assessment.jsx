import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Crosshair, ShieldCheck, ShieldWarning } from "../icons.js";
import { copyFor } from "../copy.js";
import { useTheme } from "../theme.js";
import CountUp from "../components/CountUp.jsx";
import Panel from "../components/Panel.jsx";
import SimWindow from "../components/SimWindow.jsx";

export default function Assessment() {
  const { type } = useParams();
  const { theme } = useTheme();
  const words = copyFor(theme);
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

  const title = key === "post" ? "Post-test" : "Pre-test";

  return (
    <div className="assess">
      <h1>{title}</h1>
      <p className="assess-note">Assessment mode: no feedback and no points until the end.</p>

      {error === "Consent required" ? (
        <Panel title="Before you start" icon={Crosshair}>
          <p>The pre-test and post-test are part of a student research project. Taking part is voluntary, and you can play the game without them.</p>
          <p>The instructor sees your results under a random code, not your username. The database still links that code to your account.</p>
          <button className="btn" onClick={() => fetch("/api/assessment/consent", { method: "POST" }).then(refresh)}>
            I agree to take part
          </button>
        </Panel>
      ) : (
        error && <p className="error" role="alert">{error}</p>
      )}

      {status && !error && (
        <button className="btn btn-ghost btn-sm" onClick={() => {
          if (window.confirm("Withdraw from the study? Your test answers will be deleted.")) {
            fetch("/api/assessment/consent", { method: "DELETE" }).then(refresh);
          }
        }}>
          Withdraw from study
        </button>
      )}

      {status && !scenario && !error && (
        <Panel title="Test complete" icon={Crosshair}>
          <p className="score-big">
            <CountUp value={status.score} /> of {status.total}
          </p>
          <p>
            {key === "pre"
              ? "Now play a few missions. When you have practised, come back for the post-test."
              : "Thank you. Your answers help show whether the game improves how people spot scams."}
          </p>
          <Link className="btn" to="/">Back to the game</Link>
        </Panel>
      )}

      {status && scenario && (
        <Panel title={`${title} // Question ${status.answered + 1} of ${status.total}`} icon={Crosshair}>
          <p className="sim-label" role="status">{words.sim}</p>
          <SimWindow scenario={scenario} />
          <p className="prompt">Is this message phishing or safe?</p>
          <div className="verdict-actions" role="group" aria-label="Your verdict">
            <button className="btn btn-danger btn-lg" aria-disabled={busy} onClick={() => submit(true)}>
              <ShieldWarning weight="fill" aria-hidden="true" />
              <span>{words.phish.main}</span>
            </button>
            <button className="btn btn-safe btn-lg" aria-disabled={busy} onClick={() => submit(false)}>
              <ShieldCheck weight="fill" aria-hidden="true" />
              <span>{words.safe.main}</span>
            </button>
          </div>
        </Panel>
      )}
    </div>
  );
}
