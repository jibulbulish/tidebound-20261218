// Tidebound sound: tiny synthesized WebAudio cues — bells, water, embers.
// No audio files; everything is oscillators and filtered noise, made on click
// so browsers allow it, and mutable with M or the sound button.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noise(dur, filterFreq, gain = 0.05, delay = 0) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  play(suit) {
    if (suit === 'ember') { noise(0.25, 2400, 0.07); tone(180, 0.2, 'sawtooth', 0.03, 70); }
    else if (suit === 'tide') { noise(0.45, 700, 0.08); tone(320, 0.4, 'sine', 0.05, 520); }
    else if (suit === 'thorn') { tone(140, 0.25, 'triangle', 0.07, 90); noise(0.15, 900, 0.04); }
    else { tone(880, 0.3, 'sine', 0.05, 1320); tone(1320, 0.35, 'sine', 0.035, 1760, 0.07); }
  },
  surge() { tone(523, 0.35, 'triangle', 0.07); tone(659, 0.35, 'triangle', 0.07, null, 0.08); tone(784, 0.5, 'triangle', 0.08, null, 0.16); },
  hurt() { tone(110, 0.3, 'sawtooth', 0.06, 55); noise(0.2, 500, 0.06); },
  bell() { tone(659, 1.1, 'sine', 0.09); tone(988, 0.9, 'sine', 0.045); tone(1318, 0.6, 'sine', 0.025); },
  draw() { noise(0.12, 3200, 0.035); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, 'triangle', 0.08, null, i * 0.14)); sfx.bell(); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.8, 'sine', 0.07, null, i * 0.18)); noise(0.9, 400, 0.05, 0.2); },
  click() { tone(660, 0.08, 'triangle', 0.04); },
};
