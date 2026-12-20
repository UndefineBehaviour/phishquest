import { useCallback, useEffect, useMemo, useState } from "react";
import { GameContext } from "./gameContext.js";
import { loadMeta, progressAfter, saveMeta } from "./game.js";
import { isSoundOn, setSoundOn as persistSound } from "./sfx.js";

const EMPTY = { answered: 0, correct: 0, points: 0, level: 1 };

// Remounted per user (see the key in App.jsx), so state starts fresh at login.
export default function GameProvider({ user, children }) {
  const username = user?.username;
  const [stats, setStats] = useState(EMPTY);
  const [meta, setMeta] = useState(() => ({ current: 0, ...(username ? loadMeta(username) : { best: 0, maxLevel: 1 }) }));
  const [mission, setMission] = useState({ count: 0, correct: 0, xp: 0 });
  const [soundOn, setSoundOnState] = useState(() => isSoundOn());

  useEffect(() => {
    if (!username) return undefined;
    let alive = true;
    fetch("/api/stats/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((s) => {
        if (!alive || !s) return;
        setStats(s);
        setMeta((m) => ({ ...m, maxLevel: Math.max(m.maxLevel, s.level) }));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [username]);

  useEffect(() => {
    if (username) saveMeta(username, meta);
  }, [username, meta]);

  const recordAnswer = useCallback(
    (r) => {
      const p = progressAfter(stats, meta, r);
      setStats(p.nextStats);
      setMeta(p.nextMeta);
      setMission((m) => ({ count: m.count + 1, correct: m.correct + (r.correct ? 1 : 0), xp: m.xp + r.points }));
      return p;
    },
    [stats, meta],
  );

  const resetMission = useCallback(() => setMission({ count: 0, correct: 0, xp: 0 }), []);

  const toggleSound = useCallback(() => {
    const next = !soundOn;
    persistSound(next);
    setSoundOnState(next);
  }, [soundOn]);

  const value = useMemo(
    () => ({ stats, meta, mission, soundOn, recordAnswer, resetMission, toggleSound }),
    [stats, meta, mission, soundOn, recordAnswer, resetMission, toggleSound],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
