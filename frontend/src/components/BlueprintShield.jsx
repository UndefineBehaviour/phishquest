// Line-art shield for the light theme, drawn like a technical sketch.
export default function BlueprintShield() {
  return (
    <svg className="blueprint-shield" viewBox="0 0 120 140" aria-hidden="true">
      <defs>
        <clipPath id="bp-right">
          <rect x="60" y="0" width="60" height="140" />
        </clipPath>
      </defs>
      <path className="bp-line" d="M60 10 L104 26 V66 C104 96 84 120 60 130 C36 120 16 96 16 66 V26 Z" />
      <path className="bp-line" d="M60 10 V130" />
      <g clipPath="url(#bp-right)">
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} className="bp-hatch" d={`M60 ${14 + i * 7} L${104} ${i * 7 - 18}`} />
        ))}
      </g>
      <path className="bp-line" d="M44 62 L56 74 L80 48" />
      <circle className="bp-line" cx="60" cy="70" r="30" strokeDasharray="3 4" />
    </svg>
  );
}
