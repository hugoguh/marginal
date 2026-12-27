/* Small synthesized sounds: no files to load. The names match rules/events.js; an event without a sound is silent. */
let ac = null,
  on = true,
  hold = null,
  master = null;
/* iPhones and iPads in silent mode also silence games in the browser. Somebody who switches the sound on by hand wants
   to hear it, so from then on it counts as something being played, like a film. Other browsers have no such thing */
const insist = () => {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
  } catch {
    /* then silent mode wins */
  }
};
const wake = () => {
  if (!on) return null;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = 0.55;
      /* several sounds at once stay clean */
      const limit = ac.createDynamicsCompressor();
      master.connect(limit);
      limit.connect(ac.destination);
    }
    /* suspended until the first tap. On iPhone and iPad also "interrupted", after a call or another app */
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch {
    ac = null;
  }
  return ac;
};
const tone = (f, at, len, type, vol, to) => {
  const a = wake();
  if (!a) return;
  const o = a.createOscillator(),
    g = a.createGain(),
    t = a.currentTime + at;
  o.type = type || 'square';
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.5, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + len + 0.02);
};
const noise = (at, len, vol, freq) => {
  const a = wake();
  if (!a) return;
  const b = a.createBuffer(1, a.sampleRate * len, a.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(),
    f = a.createBiquadFilter(),
    g = a.createGain();
  f.type = 'lowpass';
  f.frequency.value = freq || 900;
  g.gain.value = vol;
  s.buffer = b;
  s.connect(f);
  f.connect(g);
  g.connect(master);
  s.start(a.currentTime + at);
};
const MELODY = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 698, 587];
const S = {
  /* the walk begins, and you know the sound is on */
  hello() {
    [523, 784].forEach((f, i) => tone(f, i * 0.11, 0.2, 'triangle', 0.5));
  },
  tip() {
    [988, 988, 1319].forEach((f, i) => tone(f, i * 0.12, 0.1, 'triangle', 0.4));
  },
  idle() {
    tone(150, 0, 0.1, 'square', 0.25);
  },
  stone() {
    tone(1047, 0, 0.3, 'triangle', 0.35);
  },
  crown() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.28, 'square', 0.45));
    tone(1568, 0.38, 0.5, 'triangle', 0.4);
  },
  power() {
    tone(120, 0, 0.6, 'sawtooth', 0.4, 900);
    noise(0.5, 0.5, 0.8, 1400);
  },
  favor() {
    [196, 247, 294, 392].forEach((f, i) => tone(f, i * 0.13, 0.25, 'triangle', 0.7));
    noise(2, 0.35, 0.9, 500);
  },
  phone() {
    for (const t of [0, 0.4]) {
      tone(440, t, 0.3, 'sine', 0.5);
      tone(480, t, 0.3, 'sine', 0.5);
    }
    S.hold(true);
  },
  /* they are talking now: no more waiting tune */
  garage() {
    S.hold(false);
  },
  police() {
    S.hold(false);
    for (let i = 0; i < 4; i++) tone(i % 2 ? 740 : 990, i * 0.2, 0.2, 'triangle', 0.4);
  },
  deadend() {
    S.ticket();
  },
  unpainted() {
    S.ticket();
  },
  ticket() {
    S.hold(false);
    tone(880, 0, 0.12, 'square', 0.35);
    tone(1175, 0.12, 0.2, 'square', 0.35);
    noise(0.45, 0.25, 0.9, 300);
  },
  honk() {
    for (const t of [0, 0.24]) {
      tone(349, t, 0.18, 'sawtooth', 0.45);
      tone(440, t, 0.18, 'sawtooth', 0.45);
    }
  },
  hit() {
    noise(0, 0.25, 1, 700);
    tone(300, 0, 0.6, 'square', 0.4, 70);
  },
  fall() {
    tone(900, 0, 0.8, 'triangle', 0.5, 90);
  },
  enter() {
    noise(0, 0.08, 1, 500);
    noise(0.16, 0.08, 1, 500);
    tone(180, 0.35, 0.35, 'sawtooth', 0.18, 330);
  },
  leave() {
    tone(330, 0, 0.35, 'sawtooth', 0.18, 180);
  },
  step() {
    tone(110, 0, 0.12, 'square', 0.4);
  },
  scratch() {
    tone(1900, 0, 0.45, 'sawtooth', 0.3, 900);
  },
  bump() {
    noise(0, 0.12, 0.8, 320);
  },
  curb() {
    tone(110, 0, 0.12, 'square', 0.4);
  },
  door() {
    tone(180, 0, 0.35, 'sawtooth', 0.18, 330);
  },
  pastry() {
    tone(784, 0, 0.1, 'triangle', 0.6);
    tone(1175, 0.09, 0.22, 'triangle', 0.6);
  },
  squeezed() {
    tone(659, 0, 0.1, 'triangle', 0.5);
    tone(988, 0.1, 0.25, 'triangle', 0.5);
  },
  streak({ n }) {
    tone(440 * 2 ** (Math.min(n, 9) / 6), 0.05, 0.16, 'triangle', 0.5);
  },
  win() {
    S.hold(false);
    [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3, 'square', 0.45));
  },
  snap() {
    S.hold(false);
    [392, 349, 311, 233].forEach((f, i) => tone(f, i * 0.22, 0.4, 'sawtooth', 0.3));
  },
  closed() {
    S.snap();
  },
  /* council hold music */
  hold(v) {
    if (hold) {
      clearInterval(hold);
      hold = null;
    }
    if (v && on) {
      let i = 0;
      hold = setInterval(() => tone(MELODY[i++ % 16], 0, 0.2, 'triangle', 0.22), 230);
    }
  },
};
let walked = 0;
export const Sound = {
  hello() {
    if (on) S.hello();
  },
  /* footsteps, or wheels on paving stones. meters: how far since the last picture */
  walk(meters, wheels) {
    if (!on) return;
    walked += meters;
    if (walked < (wheels ? 0.55 : 0.85)) return;
    walked = 0;
    if (wheels) noise(0, 0.035, 0.22, 1700);
    else noise(0, 0.07, 0.32, 420 + Math.random() * 160);
  },
  play(n, event) {
    if (on && S[n]) S[n](event);
  },
  stop() {
    S.hold(false);
  },
  hold() {
    S.hold(true);
  },
  set(v) {
    on = v;
    if (!v) S.hold(false);
    else {
      insist();
      S.hello();
    }
  },
  get on() {
    return on;
  },
  wake,
  insist,
  names: Object.keys(S).filter((n) => n !== 'hold' && n !== 'hello'),
};
