// Procedural WebAudio: every sound is synthesized, no audio files.
// A soft greenhouse pad (filtered saw chords + birdsong chirps) under
// short one-shot effects for cards, hits, coins and victories.

let ctx = null;
let master = null;
let muted = false;
let padTimer = null;
let chirpTimer = null;

export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.18, vol = 0.2, delay = 0 }) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.15, vol = 0.16, delay = 0, freq = 1200 }) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

const SFX = {
  click:  () => tone({ freq: 660, end: 520, type: 'triangle', dur: 0.07, vol: 0.1 }),
  card:   () => { noiseBurst({ dur: 0.12, vol: 0.1, freq: 2400 }); tone({ freq: 523, end: 784, type: 'triangle', dur: 0.14, vol: 0.1 }); },
  draw:   () => noiseBurst({ dur: 0.09, vol: 0.07, freq: 3000 }),
  hit:    () => { noiseBurst({ dur: 0.14, vol: 0.2, freq: 700 }); tone({ freq: 190, end: 70, type: 'square', dur: 0.16, vol: 0.12 }); },
  bigHit: () => { noiseBurst({ dur: 0.26, vol: 0.26, freq: 480 }); tone({ freq: 140, end: 48, type: 'sawtooth', dur: 0.3, vol: 0.16 }); },
  block:  () => { tone({ freq: 880, type: 'triangle', dur: 0.16, vol: 0.12 }); tone({ freq: 1320, type: 'sine', dur: 0.2, vol: 0.08, delay: 0.04 }); },
  hurt:   () => tone({ freq: 320, end: 140, type: 'sawtooth', dur: 0.22, vol: 0.14 }),
  poison: () => { tone({ freq: 420, end: 210, type: 'sine', dur: 0.3, vol: 0.12 }); noiseBurst({ dur: 0.2, vol: 0.06, freq: 900 }); },
  heal:   () => [523, 659, 784].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.32, vol: 0.1, delay: i * 0.09 })),
  coin:   () => { tone({ freq: 1568, type: 'square', dur: 0.09, vol: 0.07 }); tone({ freq: 2093, type: 'square', dur: 0.16, vol: 0.07, delay: 0.07 }); },
  power:  () => [392, 523, 659, 1047].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.34, vol: 0.11, delay: i * 0.08 })),
  death:  () => { tone({ freq: 440, end: 55, type: 'sawtooth', dur: 0.55, vol: 0.14 }); noiseBurst({ dur: 0.4, vol: 0.12, freq: 400 }); },
  victory:() => [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.5, vol: 0.13, delay: i * 0.13 })),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.6, vol: 0.13, delay: i * 0.22 })),
  error:  () => tone({ freq: 180, end: 150, type: 'square', dur: 0.12, vol: 0.08 }),
  turn:   () => tone({ freq: 440, end: 587, type: 'triangle', dur: 0.16, vol: 0.1 }),
};

export function sfx(name) {
  try { (SFX[name] || SFX.click)(); } catch { /* audio is decoration, never fatal */ }
}

// Slow chord pad + occasional birdsong. Starts on first user gesture.
export function startAmbience() {
  const ac = ensureContext();
  if (!ac || padTimer) return;
  const chords = [[220, 277, 330], [196, 247, 294], [174, 220, 262], [165, 208, 247]];
  let step = 0;
  const playChord = () => {
    const chord = chords[step++ % chords.length];
    chord.forEach((freq) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const filter = ac.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      filter.type = 'lowpass';
      filter.frequency.value = 640;
      const t0 = ac.currentTime;
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(0.016, t0 + 1.6);
      gain.gain.linearRampToValueAtTime(0, t0 + 5.8);
      osc.connect(filter).connect(gain).connect(master);
      osc.start(t0);
      osc.stop(t0 + 6);
    });
  };
  playChord();
  padTimer = setInterval(playChord, 5600);
  const chirp = () => {
    if (!muted && Math.random() < 0.75) {
      const base = 2400 + Math.random() * 1400;
      tone({ freq: base, end: base * 1.35, type: 'sine', dur: 0.12, vol: 0.022 });
      tone({ freq: base * 1.15, end: base * 0.9, type: 'sine', dur: 0.1, vol: 0.018, delay: 0.16 });
    }
    chirpTimer = setTimeout(chirp, 3800 + Math.random() * 5200);
  };
  chirpTimer = setTimeout(chirp, 2400);
}
