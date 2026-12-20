// Game rules that live in the browser. Points and levels still come from the
// server; ranks, badges and streaks are computed from them, so they never
// change how the study is scored.
export const MISSION_SIZE = 10;

export const RANKS = [
  { name: "Rookie", min: 0 },
  { name: "Junior Analyst", min: 50 },
  { name: "Analyst", min: 150 },
  { name: "Senior Analyst", min: 300 },
  { name: "Threat Hunter", min: 500 },
  { name: "Cyber Sentinel", min: 800 },
];

export function rankFor(points) {
  let index = 0;
  RANKS.forEach((r, i) => {
    if (points >= r.min) index = i;
  });
  const current = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  const progress = next ? (points - current.min) / (next.min - current.min) : 1;
  return { index, name: current.name, next, progress, toNext: next ? next.min - points : 0 };
}

export const BADGES = [
  { id: "first-catch", name: "First catch", hint: "Answer a case correctly", icon: "Target", test: ({ stats }) => stats.correct >= 1 },
  { id: "ten-cases", name: "Ten cases", hint: "Answer 10 cases", icon: "ListChecks", test: ({ stats }) => stats.answered >= 10 },
  { id: "twenty-five", name: "Case veteran", hint: "Answer 25 cases", icon: "Medal", test: ({ stats }) => stats.answered >= 25 },
  { id: "sharp-eye", name: "Sharp eye", hint: "Get 5 correct in a row", icon: "Flame", test: ({ best }) => best >= 5 },
  { id: "hot-streak", name: "Hot streak", hint: "Get 10 correct in a row", icon: "Lightning", test: ({ best }) => best >= 10 },
  { id: "clearance-2", name: "Clearance 2", hint: "Reach level 2", icon: "ShieldCheck", test: ({ maxLevel }) => maxLevel >= 2 },
  { id: "clearance-3", name: "Clearance 3", hint: "Reach level 3", icon: "Trophy", test: ({ maxLevel }) => maxLevel >= 3 },
  {
    id: "sharpshooter",
    name: "Sharpshooter",
    hint: "80% correct over 20 cases",
    icon: "Eye",
    test: ({ stats }) => stats.answered >= 20 && stats.correct / stats.answered >= 0.8,
  },
  { id: "baseline", name: "Baseline set", hint: "Finish the pre-test", icon: "Gauge", test: ({ tests }) => Boolean(tests?.pre?.done) },
  { id: "debrief", name: "Debriefed", hint: "Finish the post-test", icon: "Fingerprint", test: ({ tests }) => Boolean(tests?.post?.done) },
];

export function earnedBadges(ctx) {
  return BADGES.filter((b) => b.test(ctx));
}

// What changes when a verdict comes back from the server.
export function progressAfter(stats, meta, r) {
  const nextStats = {
    answered: stats.answered + 1,
    correct: stats.correct + (r.correct ? 1 : 0),
    points: stats.points + r.points,
    level: r.level,
  };
  const current = r.correct ? meta.current + 1 : 0;
  const nextMeta = {
    current,
    best: Math.max(meta.best, current),
    maxLevel: Math.max(meta.maxLevel, r.level),
  };

  const had = new Set(earnedBadges({ stats, ...meta }).map((b) => b.id));
  const gained = earnedBadges({ stats: nextStats, ...nextMeta }).filter((b) => !had.has(b.id));

  const rankBefore = rankFor(stats.points).index;
  const rankAfter = rankFor(nextStats.points).index;
  const messages = [];
  if (r.level > stats.level) messages.push(`Clearance up: you are now on level ${r.level}.`);
  else if (r.level < stats.level) messages.push(`Back to level ${r.level} for more practice.`);
  if (rankAfter > rankBefore) messages.push(`Rank up: ${RANKS[rankAfter].name}.`);
  gained.forEach((b) => messages.push(`Badge unlocked: ${b.name}.`));

  return {
    nextStats,
    nextMeta,
    gained,
    messages,
    celebrate: rankAfter > rankBefore || r.level > stats.level,
  };
}

const metaKey = (username) => `phishquest.meta.${username}`;

export function loadMeta(username) {
  try {
    const saved = JSON.parse(localStorage.getItem(metaKey(username)) ?? "{}");
    return { best: Number(saved.best) || 0, maxLevel: Number(saved.maxLevel) || 1 };
  } catch {
    return { best: 0, maxLevel: 1 };
  }
}

export function saveMeta(username, meta) {
  try {
    localStorage.setItem(metaKey(username), JSON.stringify({ best: meta.best, maxLevel: meta.maxLevel }));
  } catch {
    /* storage unavailable, the badge simply will not persist */
  }
}
