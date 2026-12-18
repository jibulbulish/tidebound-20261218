// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
// A low sea-drone under the title, a paper snap when a card lands, a bell for the tide.
let ctx = null;
let enabled = true;

function ensure() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!enabled) return;
  const ac = ensure();
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sound = {
  toggle() { enabled = !enabled; return enabled; },
  get on() { return enabled; },
  deal() { tone(660, 0.09, 'triangle', 0.05, 440); },
  play(suit) {
    const base = { ember: 220, tide: 330, thorn: 262, star: 523 }[suit] ?? 330;
    tone(base, 0.22, 'triangle', 0.11, base * 1.5);
    tone(base * 2, 0.16, 'sine', 0.05, null, 0.04);
  },
  hurt() { tone(160, 0.28, 'sawtooth', 0.07, 82); },
  shield() { tone(392, 0.3, 'sine', 0.09, 587); },
  tide() { tone(196, 0.7, 'sine', 0.08, 294); tone(294, 0.7, 'sine', 0.05, 392, 0.12); },
  surge() { [440, 554, 659, 880].forEach((f, i) => tone(f, 0.24, 'triangle', 0.09, null, i * 0.07)); },
  win() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.55, 'triangle', 0.11, null, i * 0.14)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'sine', 0.1, f * 0.94, i * 0.2)); },
};
