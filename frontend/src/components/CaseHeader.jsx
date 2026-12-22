import { Flame } from "../icons.js";
import { MISSION_SIZE } from "../game.js";
import { TYPE_NAMES } from "../copy.js";
import { clock } from "../hooks.js";

export default function CaseHeader({ scenario, streak, seconds, missionCount }) {
  const id = String(scenario.id).padStart(3, "0");
  const type = TYPE_NAMES[scenario.type] ?? scenario.type;
  return (
    <header className="case-bar">
      <div className="case-bar-main">
        <h1>
          Case #{id} // Incoming {type.toLowerCase()}
        </h1>
        <p className="case-sub">
          Category: {type} // Difficulty: Level {scenario.difficulty} (adaptive) // Reward: <strong>+{10 * scenario.difficulty} XP</strong>
        </p>
      </div>
      <dl className="case-stats">
        <div className={`streak${streak >= 3 ? " is-hot" : ""}`}>
          <Flame weight="fill" aria-hidden="true" />
          <dt className="sr-only">Streak</dt>
          <dd>Streak x{streak}</dd>
        </div>
        <div>
          <dt>Time on case</dt>
          <dd>{clock(seconds)}</dd>
        </div>
        <div>
          <dt>Mission</dt>
          <dd>
            {Math.min(missionCount, MISSION_SIZE)}/{MISSION_SIZE}
          </dd>
        </div>
      </dl>
    </header>
  );
}
