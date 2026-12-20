import { useEffect } from "react";
import { Link } from "react-router-dom";
import confetti from "canvas-confetti";
import { Trophy } from "../icons.js";
import CountUp from "./CountUp.jsx";

export default function MissionSummary({ mission, unlocked, onNew, onClose }) {
  const accuracy = mission.count === 0 ? 0 : Math.round((100 * mission.correct) / mission.count);

  useEffect(() => {
    confetti({
      particleCount: 110,
      spread: 75,
      startVelocity: 35,
      origin: { y: 0.3 },
      colors: ["#f5b83d", "#46e0a0", "#5dd6e8"],
      disableForReducedMotion: true,
    });
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-back">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="mission-title">
        <Trophy className="modal-icon" weight="fill" aria-hidden="true" />
        <h2 id="mission-title">Mission complete</h2>
        <div className="tally">
          <div>
            <strong><CountUp value={accuracy} />%</strong>
            <span>Accuracy</span>
          </div>
          <div>
            <strong><CountUp value={mission.xp} /></strong>
            <span>XP earned</span>
          </div>
          <div>
            <strong><CountUp value={mission.correct} /></strong>
            <span>Correct</span>
          </div>
        </div>
        {unlocked.length > 0 && (
          <>
            <h3>Badges unlocked</h3>
            <ul>
              {unlocked.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </>
        )}
        <div className="modal-actions">
          <button className="btn" onClick={onNew} autoFocus>New mission</button>
          <Link className="btn btn-ghost" to="/threats">Read the threat files</Link>
        </div>
      </div>
    </div>
  );
}
