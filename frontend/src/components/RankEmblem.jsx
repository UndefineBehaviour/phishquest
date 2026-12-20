const TIERS = ["bronze", "bronze", "silver", "silver", "gold", "gold"];

export default function RankEmblem({ index, size = 44 }) {
  const tier = TIERS[index] ?? "gold";
  return (
    <svg className={`emblem tier-${tier}`} width={size} height={(size * 56) / 48} viewBox="0 0 48 56" aria-hidden="true">
      <path className="emblem-shield" d="M24 2 44 9v19c0 12-9 21-20 26C13 49 4 40 4 28V9z" />
      <text className="emblem-num" x="24" y="35" textAnchor="middle">
        {index + 1}
      </text>
    </svg>
  );
}
