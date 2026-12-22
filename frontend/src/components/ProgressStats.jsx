import { motion } from "motion/react";
import { MISSION_SIZE, rankFor } from "../game.js";
import { useGame } from "../gameContext.js";

export default function ProgressStats({ action }) {
  const { stats, meta, mission } = useGame();
  const rank = rankFor(stats.points);
  const done = Math.min(mission.count, MISSION_SIZE);
  const share = done / MISSION_SIZE;
  const accuracy = stats.answered === 0 ? 0 : Math.round((100 * stats.correct) / stats.answered);
  const target = rank.next ? rank.next.min : stats.points;

  return (
    <div className="progress">
      <div className="progress-main">
        <p className="progress-line">
          Session progress: {done} of {MISSION_SIZE} cases // {stats.points} / {target} XP
        </p>
        <div
          className="seg-bar"
          role="progressbar"
          aria-label="Mission progress"
          aria-valuemin={0}
          aria-valuemax={MISSION_SIZE}
          aria-valuenow={done}
        >
          <motion.div className="seg-fill" initial={false} animate={{ width: `${share * 100}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
          {[0.25, 0.5, 0.75, 1].map((p) => (
            <span key={p} className={`seg-node${share >= p ? " is-lit" : ""}`} style={{ left: `${p * 100}%` }} />
          ))}
        </div>
        <p className="progress-stats">
          <span>Cases: <strong>{stats.answered}</strong></span>
          <span>Accuracy: <strong>{accuracy}%</strong></span>
          <span>Streak: <strong>{meta.current}</strong></span>
        </p>
      </div>
      {action}
    </div>
  );
}
