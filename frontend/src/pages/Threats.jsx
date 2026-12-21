import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import * as Icons from "../icons.js";
import { NUMBERS, REPORT, THREATS } from "../data/threats.js";

const REGION_LABEL = { india: "India", world: "Worldwide" };

function Regions({ regions }) {
  return (
    <span className="t-regions">
      {regions.map((r) => (
        <span key={r} className={`region region-${r}`}>{REGION_LABEL[r]}</span>
      ))}
    </span>
  );
}

export default function Threats() {
  const { id } = useParams();
  const reduce = useReducedMotion();
  const [scope, setScope] = useState("all");

  const list = THREATS.filter((t) => scope === "all" || t.regions.includes(scope));
  const chosen = THREATS.find((t) => t.id === id);
  const selected = chosen && list.includes(chosen) ? chosen : list[0];
  const countFor = (value) => (value === "all" ? THREATS.length : THREATS.filter((t) => t.regions.includes(value)).length);
  const SelectedIcon = Icons[selected.icon] ?? Icons.Warning;

  return (
    <div>
      <div className="page-head">
        <h1>Threat files</h1>
        <p>
          The scams behind the cases you play, from India and around the world. Read how each one works, what gives it away
          and what to do about it.
        </p>
      </div>

      <div className="numbers">
        {NUMBERS.map((n) => (
          <div className="stat-tile" key={n.label}>
            <p className="big">{n.big}</p>
            <p className="label">{n.label}</p>
            <p className="note">{n.note}</p>
            <p className="src">Source: {n.src}</p>
          </div>
        ))}
      </div>
      <p className="fine-print">
        Figures were checked in December 2026. They count only reported cases, so real losses are higher.
      </p>

      <div className="filters" role="group" aria-label="Show threats from">
        {[["all", "All"], ["india", "India"], ["world", "Worldwide"]].map(([value, label]) => (
          <button key={value} className="btn btn-ghost btn-sm" aria-pressed={scope === value} onClick={() => setScope(value)}>
            {label}
            <span className="count">{countFor(value)}</span>
          </button>
        ))}
      </div>
      <p className="fine-print" role="status">
        Showing {list.length} of {THREATS.length} threat files
        {scope === "india" ? " seen in India" : scope === "world" ? " seen worldwide" : ""}.
      </p>

      <div className="threat-layout">
        <ul className="threat-list" aria-label="Threat files">
          {list.map((t) => {
            const Icon = Icons[t.icon] ?? Icons.Warning;
            return (
              <li key={t.id}>
                <Link to={`/threats/${t.id}`} aria-current={t.id === selected.id ? "page" : undefined}>
                  <Icon weight="fill" aria-hidden="true" />
                  <span className="t-name">{t.name}</span>
                  <Regions regions={t.regions} />
                </Link>
              </li>
            );
          })}
        </ul>

        <motion.article
          key={selected.id}
          className="threat-detail"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <div className="detail-title">
            <SelectedIcon weight="fill" aria-hidden="true" />
            <h2>{selected.name}</h2>
          </div>
          <div className="detail-tags">
            <Regions regions={selected.regions} />
            <span className="muted">Seen through: {selected.channel}</span>
          </div>
          <p>{selected.summary}</p>

          <div className="detail-grid">
            <section className="detail-block">
              <h3>How it works</h3>
              <ol className="steps">
                {selected.how.map((s) => <li key={s}>{s}</li>)}
              </ol>
            </section>
            <section className="detail-block">
              <h3>Red flags</h3>
              <ul className="mark-list warn">
                {selected.flags.map((f) => (
                  <li key={f}><Icons.Warning weight="fill" aria-hidden="true" /><span>{f}</span></li>
                ))}
              </ul>
              <h3>What to do</h3>
              <ul className="mark-list good">
                {selected.protect.map((f) => (
                  <li key={f}><Icons.Check weight="bold" aria-hidden="true" /><span>{f}</span></li>
                ))}
              </ul>
            </section>
          </div>

          <div className="local-note">
            <p><strong>Good to know:</strong> {selected.local}</p>
          </div>

          <div className="report-box">
            <p><strong>If it happens to you in India:</strong> call {REPORT.india.helpline} and report at{" "}
              <a href={REPORT.india.site} target="_blank" rel="noreferrer">{REPORT.india.siteLabel}</a>. Do it quickly.</p>
            <p><strong>Elsewhere:</strong> report to your national cybercrime service, for example{" "}
              <a href={REPORT.world.site} target="_blank" rel="noreferrer">{REPORT.world.siteLabel}</a>.</p>
          </div>

          <Link className="btn" to="/" style={{ marginTop: "1rem" }}>
            Practise in the game
            <Icons.ArrowRight weight="bold" aria-hidden="true" />
          </Link>

          <p className="sources">Sources: {selected.sources.join(" ")}</p>
        </motion.article>
      </div>
    </div>
  );
}
