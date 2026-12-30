/**
 * Synthesizes deterministic, subtle minimal-line 16-bit PCM WAV SFX into public/minimal-line/sfx/.
 * Zero external downloads, tailored for calm-sharp paper/ink motion graphics.
 */
const fs = require("node:fs");
const path = require("node:path");

const SR = 24000;
const OUT_DIR = path.resolve(__dirname, "..", "public", "minimal-line", "sfx");
fs.mkdirSync(OUT_DIR, { recursive: true });

function writeWav(filename, samples) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // Mono
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(samples.length * 2, 40);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT_DIR, filename), buf);
}

// 1. Crisp mechanical pen/counter tick (35ms)
function makeTick() {
  const n = Math.floor(SR * 0.045);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 140);
    out[i] = env * (0.45 * Math.sin(2 * Math.PI * 1650 * t) + 0.25 * Math.sin(2 * Math.PI * 3100 * t));
  }
  writeWav("tick.wav", out);
}

// 2. Soft ink dot pop (90ms, subtle pitch rise)
function makeDotPop() {
  const n = Math.floor(SR * 0.11);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const freq = 260 + 420 * (1 - Math.exp(-t * 32));
    phase += (2 * Math.PI * freq) / SR;
    const env = Math.sin(Math.min(1, t / 0.008) * (Math.PI / 2)) * Math.exp(-t * 38);
    out[i] = env * 0.55 * Math.sin(phase);
  }
  writeWav("dot-pop.wav", out);
}

// 3. Soft paper brush whoosh (220ms, deterministic filtered noise)
function makePaperWhoosh() {
  const n = Math.floor(SR * 0.24);
  const out = new Float32Array(n);
  let seed = 1337;
  let lp = 0;
  for (let i = 0; i < n; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 4294967296) * 2 - 1;
    const t = i / (n - 1);
    const env = Math.sin(Math.PI * t) ** 1.6;
    const alpha = 0.06 + 0.14 * Math.sin(Math.PI * t);
    lp = lp + alpha * (white - lp);
    out[i] = lp * env * 0.65;
  }
  writeWav("paper-whoosh.wav", out);
}

// 4. Warm minimal harmonic chime for turning point / payoff (550ms)
function makeTurnChime() {
  const n = Math.floor(SR * 0.6);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const attack = Math.min(1, t / 0.012);
    const env = attack * Math.exp(-t * 6.5);
    out[i] =
      env *
      (0.38 * Math.sin(2 * Math.PI * 523.25 * t) +
        0.24 * Math.sin(2 * Math.PI * 783.99 * t) +
        0.14 * Math.sin(2 * Math.PI * 1046.5 * t));
  }
  writeWav("turn-chime.wav", out);
}

makeTick();
makeDotPop();
makePaperWhoosh();
makeTurnChime();
console.log("Generated minimal SFX kit in", OUT_DIR);
