// Tiny WebAudio synth: every sound in Mirror Market is made here,
// no audio files. The context wakes on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') {
    const p = ctx.resume();
    if (p && p.catch) p.catch(() => {});
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, delay = 0, slide = 0) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  found(combo = 1) {
    const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
    tone(base, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.22, 'sine', 0.16, 0.07);
    tone(base * 2, 0.3, 'triangle', 0.1, 0.14);
  },
  wrong() {
    tone(190, 0.22, 'sawtooth', 0.07, 0, -70);
    tone(140, 0.26, 'square', 0.05, 0.03, -40);
  },
  hint() {
    tone(1180, 0.35, 'sine', 0.1, 0, 500);
    tone(1760, 0.4, 'sine', 0.07, 0.1, 300);
  },
  click() { tone(520, 0.07, 'triangle', 0.08); },
  tick() { tone(980, 0.05, 'square', 0.035); },
  levelWin() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.15, i * 0.11));
    tone(1319, 0.55, 'sine', 0.13, 0.46);
  },
  champion() {
    [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.4, 'triangle', 0.15, i * 0.13));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.13, i * 0.16));
  },
};
