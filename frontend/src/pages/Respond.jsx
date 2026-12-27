import { useState } from "react";
import Panel from "../components/Panel.jsx";
import { ShieldCheck } from "../icons.js";
import { INCIDENTS } from "../data/incidents.js";

export default function Respond() {
  const [round, setRound] = useState(0);
  const [ticked, setTicked] = useState([]);
  const [checked, setChecked] = useState(false);
  const incident = INCIDENTS[round];
  const allRight = incident.actions.every(([, right], i) => right === ticked.includes(i));

  const toggle = (i) => setTicked(ticked.includes(i) ? ticked.filter((x) => x !== i) : [...ticked, i]);
  const next = () => {
    setRound((round + 1) % INCIDENTS.length);
    setTicked([]);
    setChecked(false);
  };

  return (
    <div>
      <div className="page-head">
        <h1>Incident response</h1>
        <p>Something has already gone wrong. Tick every action you should take.</p>
      </div>
      <Panel title={`${round + 1} of ${INCIDENTS.length}: ${incident.title}`} icon={ShieldCheck}>
        <p>{incident.story}</p>
        <ul className="actions">
          {incident.actions.map(([text, right, why], i) => (
            <li key={text}>
              <label>
                <input type="checkbox" checked={ticked.includes(i)} disabled={checked} onChange={() => toggle(i)} />
                <span>{text}</span>
              </label>
              {checked && <p className="muted"><strong>{right ? "Do this." : "Avoid this."}</strong> {why}</p>}
            </li>
          ))}
        </ul>
        {checked ? (
          <div role="status">
            <p><strong>{allRight ? "All correct." : "Not quite. Read the notes above."}</strong></p>
            <button className="btn" onClick={next}>{round + 1 < INCIDENTS.length ? "Next incident" : "Start again"}</button>
          </div>
        ) : (
          <button className="btn" disabled={ticked.length === 0} onClick={() => setChecked(true)}>Check my response</button>
        )}
      </Panel>
    </div>
  );
}
