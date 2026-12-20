import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

// Counts from 0 up to `value`, or jumps straight there when motion is reduced.
export default function CountUp({ value, ms = 700 }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    if (reduce) {
      frame.current = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(frame.current);
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / ms);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [value, ms, reduce]);

  return <>{shown}</>;
}
