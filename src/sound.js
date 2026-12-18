// Original, non-musical interface sounds, synthesized live with the Web Audio
// API (no audio files, no music, no recitation). Silent unless the student
// turns sound on in Settings; nothing ever plays on page load.
import { getState } from './store';

let ctx = null;
let last = {};
function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function noise(c, out, { start = 0, dur = 0.3, from = 900, to = 2600, q = 0.9, gain = 0.05 }) {
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const x = i / len;
    d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * x), 1.6);
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  const t0 = c.currentTime + start;
  f.frequency.setValueAtTime(from, t0);
  f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(out);
  src.start(t0);
}

function knock(c, out, { start = 0, freq = 180, dur = 0.12, gain = 0.12 }) {
  const o = c.createOscillator();
  const g = c.createGain();
  const t0 = c.currentTime + start;
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, t0);
  o.frequency.exponentialRampToValueAtTime(freq * 0.6, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(out);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

const SOUNDS = {
  // soft paper page-turn
  page: (c, o) => { noise(c, o, { dur: 0.28, from: 700, to: 3200, gain: 0.05 }); noise(c, o, { start: 0.12, dur: 0.18, from: 2600, to: 1200, gain: 0.025 }); },
  // gentle confirmation when saving: a soft wooden "tock"
  save: (c, o) => knock(c, o, { freq: 220, gain: 0.1 }),
  // opening the journal: a slow soft breath of air
  open: (c, o) => noise(c, o, { dur: 0.9, from: 400, to: 1800, q: 0.6, gain: 0.04 }),
  // completing a section: two very soft taps
  complete: (c, o) => { knock(c, o, { freq: 260, gain: 0.07 }); knock(c, o, { start: 0.14, freq: 300, gain: 0.06 }); },
};

export function play(name, force = false) {
  const { sound, volume } = getState().settings;
  if (!sound && !force) return;
  const now = Date.now();
  if (now - (last[name] || 0) < 350) return; // never rapid-fire / repetitive
  last[name] = now;
  try {
    const c = ac();
    if (!c || !SOUNDS[name]) return;
    const master = c.createGain();
    master.gain.value = Math.max(0, Math.min(1, volume ?? 0.6));
    master.connect(c.destination);
    SOUNDS[name](c, master);
  } catch { /* audio unavailable — app works silently */ }
}
