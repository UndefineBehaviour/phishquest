import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ChartBar, DownloadSimple } from "../icons.js";
import Panel from "../components/Panel.jsx";

const NAMES = { EMAIL: "Phishing email", SMS: "SMS / UPI scam", LOGIN_PAGE: "Fake login page", CHAT: "Social engineering chat" };
const pct = (part, whole) => (whole === 0 ? 0 : Math.round((100 * part) / whole));

function testCell(answered, correct, total) {
  if (answered === 0) return "not taken";
  if (answered < total) return `in progress, ${answered} of ${total} answered`;
  return `${correct} of ${total}`;
}

// Spreadsheet programs run text that starts with = + - @ as a formula, so defuse those.
function cell(value) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function buildCsv(data) {
  const rows = [];
  const add = (...cells) => rows.push(cells.map(cell).join(","));
  add("PhishQuest instructor report");
  add("Players", data.players);
  add("Answers", data.answers);
  add();
  add("Category", "Answers", "Correct", "Accuracy %");
  data.byCategory.forEach((c) => add(NAMES[c.category], c.answers, c.correct, pct(c.correct, c.answers)));
  add();
  add("Most missed scenario", "Category", "Attempts", "Misses", "Miss rate %");
  data.mostMissed.forEach((m) => add(m.title, NAMES[m.category], m.attempts, m.misses, pct(m.misses, m.attempts)));
  add();
  add("Participant code", "Pre-test answered", "Pre-test correct", "Post-test answered", "Post-test correct");
  data.participants.forEach((p) => add(p.username, p.preAnswered, p.preCorrect, p.postAnswered, p.postCorrect));
  return "\uFEFF" + rows.join("\n");
}

function downloadCsv(data) {
  const blob = new Blob([buildCsv(data)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "phishquest-report.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function Bar({ correct, answers }) {
  const right = pct(correct, answers);
  return (
    <span className="bar" aria-hidden="true">
      <motion.span className="bar-right" initial={{ width: 0 }} animate={{ width: `${right}%` }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
      <span className="bar-missed" style={{ width: answers === 0 ? 0 : `${100 - right}%` }} />
    </span>
  );
}

export default function Instructor() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/api/instructor/dashboard")
      .then((res) => {
        if (!res.ok) throw new Error("Could not load the dashboard");
        return res.json();
      })
      .then((d) => {
        if (alive) setData(d);
      })
      .catch((e) => {
        if (alive) setError(e.message);
      });
    return () => {
      alive = false;
    };
  }, []);

  const overall = data ? pct(data.byCategory.reduce((n, c) => n + c.correct, 0), data.answers) : 0;

  return (
    <div className="dash">
      <h1>Instructor analytics</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {!data && !error && <p className="muted">Loading...</p>}

      {data && (
        <>
          <div className="dash-top">
            <dl className="dash-stats">
              <div><dt>Class participants</dt><dd>{data.players}</dd></div>
              <div><dt>Total scenarios completed</dt><dd>{data.answers}</dd></div>
              <div><dt>Class accuracy</dt><dd>{overall}%</dd></div>
            </dl>
            <button className="btn" onClick={() => downloadCsv(data)}>
              <DownloadSimple weight="bold" aria-hidden="true" />
              Export CSV report
            </button>
          </div>

          <Panel title="Category performance diagnostics" icon={ChartBar}>
            <ul className="diag">
              {data.byCategory.map((c) => (
                <li key={c.category}>
                  <p className="diag-head">
                    <span>{NAMES[c.category]}</span>
                    <span>{c.answers === 0 ? "no data" : `[ ${pct(c.correct, c.answers)}% ] (${c.correct}/${c.answers} correct)`}</span>
                  </p>
                  <Bar correct={c.correct} answers={c.answers} />
                </li>
              ))}
            </ul>
            <p className="legend"><span className="key key-right" /> Correct <span className="key key-missed" /> Missed</p>
          </Panel>

          <Panel title="Most missed threat signals" icon={ChartBar}>
            {data.mostMissed.length === 0 ? (
              <p className="muted">No misses yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Scenario</th><th>Threat type</th><th>Miss rate</th></tr></thead>
                  <tbody>
                    {data.mostMissed.map((m) => (
                      <tr key={m.id}>
                        <td>{m.title}</td>
                        <td>{NAMES[m.category]}</td>
                        <td>{pct(m.misses, m.attempts)}% ({m.misses} of {m.attempts})</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Pre-test and post-test" icon={ChartBar}>
            {data.study.completedBoth === 0 ? (
              <p className="muted">No player has finished both tests yet.</p>
            ) : (
              <>
                <p>
                  {data.study.completedBoth} {data.study.completedBoth === 1 ? "player" : "players"} finished both tests. Average score was {data.study.avgPre.toFixed(1)} of{" "}
                  {data.preTotal} before and {data.study.avgPost.toFixed(1)} of {data.postTotal} after. The comparison below
                  counts only players who finished both.
                </p>
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Category</th><th>Pre-test</th><th>Post-test</th><th>Change</th></tr></thead>
                    <tbody>
                      {data.study.byCategory.map((c) => {
                        const pre = pct(c.preCorrect, c.preAnswers);
                        const post = pct(c.postCorrect, c.postAnswers);
                        const diff = post - pre;
                        return (
                          <tr key={c.category}>
                            <td>{NAMES[c.category]}</td>
                            <td>{pre}%</td>
                            <td>{post}%</td>
                            <td>{diff > 0 ? `+${diff}` : diff} points</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            {data.participants.length > 0 && (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Participant code</th><th>Pre-test</th><th>Post-test</th></tr></thead>
                  <tbody>
                    {data.participants.map((p) => (
                      <tr key={p.username}>
                        <td>{p.username}</td>
                        <td>{testCell(p.preAnswered, p.preCorrect, data.preTotal)}</td>
                        <td>{testCell(p.postAnswered, p.postCorrect, data.postTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}