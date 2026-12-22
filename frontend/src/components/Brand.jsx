import { ShieldCheck } from "../icons.js";
import { PROJECT_INFO } from "../config.js";
import { copyFor } from "../copy.js";
import { useTheme } from "../theme.js";

export default function Brand({ large = false }) {
  const { theme } = useTheme();
  const sub = theme === "light" ? `${copyFor(theme).sub} // Project code: ${PROJECT_INFO.code}` : copyFor(theme).sub;
  return (
    <span className={`brand${large ? " brand-lg" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <ShieldCheck weight={theme === "light" ? "light" : "bold"} />
      </span>
      <span className="brand-text">
        <span className="brand-word">
          Phish<span>Quest</span>
        </span>
        <span className="brand-sub">{sub}</span>
      </span>
    </span>
  );
}
