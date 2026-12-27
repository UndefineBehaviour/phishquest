import { useState } from "react";
import SimWindow from "../components/SimWindow.jsx";
import { PAIRS } from "../data/pairs.js";

export default function Compare() {
  const [round, setRound] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const pair = PAIRS[round];

  const choose = (i) => {
    setPick(i);
    if (i === pair.fake) setScore(score + 1);
  };
  const go = (next) => {
    setRound(next);
    setPick(null);
    if (next === 0) setScore(0);
  };
  const name = (i) => (i === 0 ? "A" : "B");

  return (
    <div>
      <div className="page-head">
        <h1>Spot the fake</h1>
        <p>Round {round + 1} of {PAIRS.length}. Score {score}. One page is fake: compare the address and what it asks for.</p>
      </div>
      <div className="compare">
        {pair.pages.map((p, i) => (
          <div key={p.url}>
            <SimWindow scenario={p} />
            <button className="btn" disabled={pick !== null} onClick={() => choose(i)}>Page {name(i)} is fake</button>
          </div>
        ))}
      </div>
      {pick !== null && (
        <div role="status">
          <p><strong>{pick === pair.fake ? "Correct." : "Not this one."}</strong> Page {name(pair.fake)} is fake. {pair.why}</p>
          <button className="btn" onClick={() => go((round + 1) % PAIRS.length)}>
            {round + 1 < PAIRS.length ? "Next round" : "Play again"}
          </button>
        </div>
      )}
    </div>
  );
}
