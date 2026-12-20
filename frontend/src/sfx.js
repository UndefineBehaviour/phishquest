// Tiny sound effects made with the Web Audio API, so there are no audio files.
// Off by default: players switch them on with the speaker button.
const KEY = "phishquest.sound";

let on = false;
try {
  on = localStorage.getItem(KEY) === "1";
} catch {
  on = false;
}
let ctx = null;

export function isSoundOn() {
  return on;
}

export function setSoundOn(value) {
  on = value;
  try {
    localStorage.setItem(KEY, value ? "1" : "0");
  } catch {
    /* storage unavailable, keep the setting for this visit only */
  }
}

function audio() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = "sine", gain = 0.08) {
  const c = audio();
  if (!c) return;
  const osc = c.createOscillator();
  const amp = c.createGain();
  const t0 = c.currentTime + start;
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp);
  amp.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.02);
}

export function playCorrect() {
  if (!on) return;
  tone(660, 0, 0.12, "triangle");
  tone(880, 0.1, 0.2, "triangle");
}

export function playWrong() {
  if (!on) return;
  tone(220, 0, 0.22, "sawtooth", 0.05);
  tone(165, 0.13, 0.3, "sawtooth", 0.05);
}

export function playLevelUp() {
  if (!on) return;
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.2, "triangle"));
}
