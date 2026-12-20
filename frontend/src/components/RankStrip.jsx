import { motion } from "motion/react";
import { Flame, Flag, ShieldCheck } from "../icons.js";
import { MISSION_SIZE, rankFor } from "../game.js";
import { useGame } from "../gameContext.js";
import RankEmblem from "./RankEmblem.jsx";

export default function RankStrip() {
  const { stats, meta, mission } = useGame();
  const rank = rankFor(stats.points);
  const percent = Math.round(rank.progress * 100);
  const missionCount = Math.min(mission.count, MISSION_SIZE);

  return (
    <section className="strip" aria-label="Your progress">
      <div className="strip-rank">
        <RankEmblem index={rank.index} />
        <div>
          <p className="strip-title">{rank.name}</p>
          <p className="strip-sub">
            {stats.points} XP, {rank.next ? `${rank.toNext} to ${rank.next.name}` : "top rank reached"}
          </p>
        </div>
      </div>
      <div className="xp" role="progressbar" aria-label="Progress to the next rank" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <motion.div className="xp-fill" initial={false} animate={{ width: `${percent}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      <ul className="chips">
        <li className={`chip${meta.current >= 3 ? " is-hot" : ""}`}>
          <Flame weight="fill" aria-hidden="true" />
          <motion.span key={meta.current} initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={{ duration: 0.2, ease: "easeOut" }}>
            {meta.current}
          </motion.span>
          <span>in a row</span>
        </li>
        <li className="chip">
          <ShieldCheck weight="fill" aria-hidden="true" />
          <span>Level {stats.level}</span>
        </li>
        <li className="chip">
          <Flag weight="fill" aria-hidden="true" />
          <span>
            Mission {missionCount} of {MISSION_SIZE}
          </span>
        </li>
      </ul>
    </section>
  );
}
