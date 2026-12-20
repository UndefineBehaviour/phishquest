import { ShieldCheck } from "../icons.js";

export default function Brand({ large = false }) {
  return (
    <span className={`brand${large ? " brand-lg" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <ShieldCheck weight="fill" />
      </span>
      <span className="brand-word">
        Phish<span>Quest</span>
      </span>
    </span>
  );
}
