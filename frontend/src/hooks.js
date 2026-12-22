import { useEffect, useState } from "react";

// Seconds since `resetKey` last changed, while `running` is true. Display only.
export function useElapsed(resetKey, running) {
  const [tick, setTick] = useState({ key: resetKey, seconds: 0 });

  useEffect(() => {
    if (!running) return undefined;
    const start = Date.now();
    const id = setInterval(() => {
      setTick({ key: resetKey, seconds: Math.floor((Date.now() - start) / 1000) });
    }, 500);
    return () => clearInterval(id);
  }, [resetKey, running]);

  return tick.key === resetKey ? tick.seconds : 0;
}

export function clock(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}
