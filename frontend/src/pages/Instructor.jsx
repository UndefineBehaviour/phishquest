import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const NAMES = { EMAIL: "Email", SMS: "SMS", LOGIN_PAGE: "Login page", CHAT: "Chat" };
const pct = (part, whole) => (whole === 0 ? 0 : Math.round((100 * part) / whole));

function testCell(answered, correct, total) {
  if (answered === 0) return "not taken";
  if (answered < total) return `in progress, ${answered} of ${total} answered`;
  return `${correct} of ${total}`;
}

export default function Instructor() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/instructor/dashboard")
      .then((res) => {
        if (!res.ok) throw new Error("Could not load the dashboard");
        return res.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <header className="topbar">
        <h1 className="brand">PhishQuest</h1>
        <Link to="/">Back to the game</Link>
      </header>
      <h2>Instructor dashboard</h2>

      {error && <p className="error" role="alert">{error}</p>}
      {!data && !error && <p>Loading...</p>}

      {data && (
        <>
          <p className="stats">
            <span>Players <strong>{data.players}</strong></span>
            <span>Answers <strong>{data.answers}</strong></span>
          </p>

          <h3>Accuracy by category</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Category</th><th>Answers</th><th>Correct</th></tr>
              </thead>
              <tbody>
                {data.byCategory.map((c) => (
                  <tr key={c.category}>
                    <td>{NAMES[c.category]}</td>
                    <td>{c.answers}</td>
                    <td>
                      <meter min="0" max="100" value={pct(c.correct, c.answers)} />{" "}
                      {c.answers === 0 ? "no data" : `${pct(c.correct, c.answers)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3>Most-missed scenarios</h3>
          {data.mostMissed.length === 0 ? (
            <p>No misses yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Scenario</th><th>Category</th><th>Missed</th></tr>
                </thead>
                <tbody>
                  {data.mostMissed.map((m) => (
                    <tr key={m.id}>
                      <td>{m.title}</td>
                      <td>{NAMES[m.category]}</td>
                      <td>{m.misses} of {m.attempts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h3>Pre-test and post-test</h3>
          {data.study.completedBoth === 0 ? (
            <p>No player has finished both tests yet.</p>
          ) : (
            <>
              <p>
                {data.study.completedBoth} players finished both tests. Average score was{" "}
                {data.study.avgPre.toFixed(1)} of {data.preTotal} before and{" "}
                {data.study.avgPost.toFixed(1)} of {data.postTotal} after.
                The comparison below counts only players who finished both.
              </p>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Category</th><th>Pre-test</th><th>Post-test</th><th>Change</th></tr>
                  </thead>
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
            <>
              <h3>Participants</h3>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Player</th><th>Pre-test</th><th>Post-test</th></tr>
                  </thead>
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
            </>
          )}
        </>
      )}
    </>
  );
}