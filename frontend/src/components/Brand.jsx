import { ShieldCheck } from "../icons.js";
import { copyFor } from "../copy.js";

export default function Brand({ large = false }) {
  return (
    <span className={`brand${large ? " brand-lg" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <ShieldCheck weight="bold" />
      </span>
      <span className="brand-text">
        <span className="brand-word">
          Phish<span>Quest</span>
        </span>
        <span className="brand-sub">{copyFor().sub}</span>
      </span>
    </span>
  );
}