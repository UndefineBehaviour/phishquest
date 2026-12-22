import { motion, useReducedMotion } from "motion/react";

// The "slam" of a rubber stamp showing the true answer. Decorative: the result text says the same.
export default function Stamp({ phishing }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`stamp ${phishing ? "stamp-phishing" : "stamp-safe"}`}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.9, rotate: -14 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: -8 }}
      transition={reduce ? { duration: 0.15 } : { type: "spring", stiffness: 520, damping: 22 }}
      aria-hidden="true"
    >
      {phishing ? "Phishing detected" : "Verified safe"}
    </motion.div>
  );
}
