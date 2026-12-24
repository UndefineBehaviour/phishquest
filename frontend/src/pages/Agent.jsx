import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as Icons from "../icons.js";
import { BADGES, earnedBadges, rankFor } from "../game.js";
import { useGame } from "../gameContext.js";
import RankEmblem from "../components/RankEmblem.jsx";
import RankStrip from "../components/RankStrip.jsx";

function testLine(t) {
  if (!t || t.total === 0) return "Not available yet";
  if (t.done) return `Done, ${t.score} of ${t.total} correct`;
  if (t.answered > 0) return `In progress, ${t.answered} of ${t.total} answered`;
  return "Not taken";
}

export default function Agent({ user }) {
  const { stats, meta } = useGame();
  const [tests, setTests] = useState(null);

  const [leaders, setLeaders] = useState([]);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((res) => (res.ok ? res.json() : []))
      .then(setLeaders)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/assessment/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((t) => {
        if (alive) setTests(t);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const rank = rankFor(stats.points);
  const earned = new Set(earnedBadges({ stats, best: meta.best, maxLevel: meta.maxLevel, tests }).map((b) => b.id));
  const accuracy = stats.answered === 0 ? 0 : Math.round((100 * stats.correct) / stats.answered);

  return (
    <div>
      <div className="agent-head">
        <RankEmblem index={rank.index} size={72} />
        <div>
          <h1>{user.username}</h1>
          <p>{rank.name}, {user.role === "INSTRUCTOR" ? "instructor" : "player"}</p>
        </div>
      </div>

      <RankStrip />

      <div className="agent-grid">
        <div className="stat-tile"><p className="big">{stats.answered}</p><p className="label">Cases answered</p></div>
        <div className="stat-tile"><p className="big">{accuracy}%</p><p className="label">Accuracy</p></div>
        <div className="stat-tile"><p className="big">{stats.points}</p><p className="label">XP</p></div>
        <div className="stat-tile"><p className="big">{meta.best}</p><p className="label">Best streak</p></div>
      </div>

      <h2>Leaderboard</h2>
      {leaders.length === 0 ? (
        <p className="muted">No scores to show yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Rank</th><th>Agent</th><th>XP</th></tr>
            </thead>
            <tbody>
              {leaders.map((l, i) => (
                <tr key={l.username}>
                  <td>{i + 1}</td>
                  <td>{l.username}{l.username === user.username && " (you)"}</td>
                  <td>{l.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Badges</h2>
      <ul className="badges">
        {BADGES.map((b) => {
          const Icon = Icons[b.icon] ?? Icons.Star;
          const has = earned.has(b.id);
          return (
            <li key={b.id} className={`badge${has ? "" : " is-locked"}`}>
              <Icon weight="fill" aria-hidden="true" />
              <strong>{b.name}</strong>
              <span>{has ? b.hint : `Locked: ${b.hint}`}</span>
            </li>
          );
        })}
      </ul>

      {user.role !== "INSTRUCTOR" && (
        <>
          <h2>Learning check</h2>
          <div className="panel">
            <div className="test-row">
              <div>
                <h3>Pre-test</h3>
                <p className="muted">{testLine(tests?.pre)}</p>
              </div>
              {tests && tests.pre.total > 0 && !tests.pre.done && (
                <Link className="btn btn-sm" to="/assessment/pre">{tests.pre.answered > 0 ? "Continue" : "Start"}</Link>
              )}
            </div>
            <div className="test-row">
              <div>
                <h3>Post-test</h3>
                <p className="muted">{tests?.pre && !tests.pre.done ? "Opens after the pre-test" : testLine(tests?.post)}</p>
              </div>
              {tests && tests.pre.done && tests.post.total > 0 && !tests.post.done && (
                <Link className="btn btn-sm" to="/assessment/post">{tests.post.answered > 0 ? "Continue" : "Start"}</Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
