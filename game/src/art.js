// Tidebound art: every card face, portrait and backdrop is inline SVG drawn
// by this file — no image files, no network, the deck paints itself.

const P = {
  gold: '#f2c14e', goldHi: '#ffe9a8', ink: '#0a1622', foam: '#e8fbff',
  ember: '#ff7a45', emberHi: '#ffd166', tide: '#39c2d7', tideHi: '#b8f1ff',
  thorn: '#8fd14f', thornHi: '#e4ffb8', star: '#c792ff', starHi: '#f0dcff',
};

function waves(color, hi, y = 62, amp = 7) {
  let d = `M0 ${y}`;
  for (let x = 0; x < 160; x += 20) d += ` q10 ${-amp} 20 0`;
  return `<path d="${d} V110 H0 Z" fill="${color}" opacity=".55"/>
          <path d="${d}" fill="none" stroke="${hi}" stroke-width="2.4" opacity=".9"/>`;
}
function rays(color, cx = 80, cy = 46, n = 9, r = 34) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    s += `<line x1="${cx + Math.cos(a) * r * 0.55}" y1="${cy + Math.sin(a) * r * 0.55}" x2="${cx + Math.cos(a) * r}" y2="${cy + Math.sin(a) * r}" stroke="${color}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
  }
  return s;
}
function stars(n = 14, seed = 7) {
  let s = '', x = seed;
  for (let i = 0; i < n; i++) {
    x = (x * 37 + 11) % 160;
    const y = (x * 13 + i * 17) % 78;
    s += `<circle cx="${x}" cy="${y + 4}" r="${i % 3 === 0 ? 1.7 : 1}" fill="#fff" opacity="${0.45 + (i % 4) * 0.13}"/>`;
  }
  return s;
}
const flame = (cx, cy, s, c1, c2) => `
  <path d="M${cx} ${cy - 30 * s} C ${cx + 16 * s} ${cy - 8 * s}, ${cx + 13 * s} ${cy + 14 * s}, ${cx} ${cy + 20 * s}
           C ${cx - 13 * s} ${cy + 14 * s}, ${cx - 16 * s} ${cy - 8 * s}, ${cx} ${cy - 30 * s} Z" fill="${c1}"/>
  <path d="M${cx} ${cy - 12 * s} C ${cx + 8 * s} ${cy} , ${cx + 6 * s} ${cy + 12 * s}, ${cx} ${cy + 16 * s}
           C ${cx - 6 * s} ${cy + 12 * s}, ${cx - 8 * s} ${cy}, ${cx} ${cy - 12 * s} Z" fill="${c2}"/>`;
const crown = (cx, cy, s, fill = P.gold) => `
  <path d="M${cx - 30 * s} ${cy + 16 * s} L${cx - 34 * s} ${cy - 16 * s} L${cx - 12 * s} ${cy + 2 * s}
           L${cx} ${cy - 24 * s} L${cx + 12 * s} ${cy + 2 * s} L${cx + 34 * s} ${cy - 16 * s}
           L${cx + 30 * s} ${cy + 16 * s} Z" fill="${fill}" stroke="#8a5a12" stroke-width="2"/>
  <circle cx="${cx}" cy="${cy + 6 * s}" r="${5 * s}" fill="${P.tide}"/>
  <circle cx="${cx - 18 * s}" cy="${cy + 8 * s}" r="${3.6 * s}" fill="${P.ember}"/>
  <circle cx="${cx + 18 * s}" cy="${cy + 8 * s}" r="${3.6 * s}" fill="${P.star}"/>`;
const bell = (cx, cy, s, fill = P.gold) => `
  <path d="M${cx} ${cy - 26 * s} a${20 * s} ${22 * s} 0 0 1 ${20 * s} ${22 * s} l${5 * s} ${14 * s} h${-50 * s} l${5 * s} ${-14 * s} a${20 * s} ${22 * s} 0 0 1 ${20 * s} ${-22 * s} Z" fill="${fill}" stroke="#8a5a12" stroke-width="2"/>
  <circle cx="${cx}" cy="${cy + 18 * s}" r="${5.5 * s}" fill="#8a5a12"/>
  <path d="M${cx - 26 * s} ${cy - 4 * s} q${-8 * s} ${4 * s} ${-6 * s} ${12 * s} M${cx + 26 * s} ${cy - 4 * s} q${8 * s} ${4 * s} ${6 * s} ${12 * s}" stroke="${P.tideHi}" fill="none" stroke-width="2.4"/>`;
const moon = (cx, cy, r, fill = P.goldHi) =>
  `<path d="M${cx + r * 0.75} ${cy - r} a${r} ${r} 0 1 0 0 ${2 * r} a${r * 0.82} ${r * 0.82} 0 1 1 0 ${-2 * r} Z" fill="${fill}"/>`;

const MOTIFS = {
  flame: () => flame(80, 52, 1.25, P.ember, P.emberHi) + waves('#3a1408', P.ember, 88, 4),
  pyre: () => flame(80, 44, 1.5, P.ember, P.emberHi) + flame(48, 58, 0.8, '#d94f1e', P.emberHi) + flame(112, 58, 0.8, '#d94f1e', P.emberHi)
    + `<path d="M34 92 L126 78 M34 78 L126 92" stroke="#5a2c14" stroke-width="7" stroke-linecap="round"/>`,
  lantern: () => `<rect x="58" y="18" width="44" height="62" rx="9" fill="#12283a" stroke="${P.gold}" stroke-width="3"/>
    ${flame(80, 52, 0.85, P.ember, P.goldHi)}<path d="M66 18 q14 -14 28 0" stroke="${P.gold}" fill="none" stroke-width="3"/>${rays(P.gold, 80, 50, 8, 46)}`,
  candle: () => flame(80, 34, 0.9, P.ember, P.goldHi) + `<rect x="68" y="52" width="24" height="42" rx="4" fill="#f4ead2"/>
    <path d="M68 58 q6 10 0 18 M92 58 q-6 12 0 20" stroke="#d8c9a3" fill="none" stroke-width="3"/>${waves('#241a2e', P.star, 96, 3)}`,
  bell: () => bell(80, 50, 1.15) + waves('#0b3550', P.tide, 90, 5),
  oar: () => `<path d="M46 96 L104 24" stroke="#a9743c" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="112" cy="20" rx="12" ry="20" transform="rotate(38 112 20)" fill="#c98d4b"/>${flame(52, 84, 0.6, P.ember, P.emberHi)}${waves('#0b3550', P.tide, 96, 4)}`,
  crown: () => crown(80, 50, 1.25) + stars(10, 3) + waves('#0b3550', P.tide, 92, 5),
  flare: () => rays(P.emberHi, 80, 40, 10, 36) + `<circle cx="80" cy="40" r="11" fill="${P.emberHi}"/><path d="M80 52 q-4 22 -14 38 M80 52 q2 24 10 40" stroke="${P.ember}" stroke-width="3" fill="none"/>${waves('#0b3550', P.tide, 96, 4)}`,
  forge: () => `<path d="M38 78 h84 l-12 16 h-60 Z" fill="#33414f"/><rect x="70" y="86" width="20" height="12" fill="#22303d"/>`
    + flame(80, 52, 1.0, P.ember, P.emberHi),
  wave: () => `<path d="M8 84 C 30 40, 58 22, 92 30 C 66 40, 58 56, 66 74 C 46 62, 26 68, 8 84 Z" fill="${P.tide}"/>
    <path d="M92 30 q22 4 24 22 q-14 -8 -24 -4" fill="${P.tideHi}"/>${waves('#0b4a5e', P.tideHi, 88, 6)}`,
  ninth: () => `<path d="M4 96 C 18 34, 58 8, 104 16 C 72 30, 60 52, 74 78 C 48 60, 22 70, 4 96 Z" fill="${P.tide}"/>
    <path d="M104 16 q34 6 34 34 q-20 -14 -34 -8" fill="${P.foam}"/><circle cx="128" cy="24" r="9" fill="${P.goldHi}"/>${waves('#083a4d', P.tideHi, 94, 5)}`,
  moon: () => moon(84, 42, 30) + stars(16, 9) + waves('#0b3550', P.tide, 86, 6),
  mirror: () => `<ellipse cx="80" cy="50" rx="34" ry="42" fill="#bfe9f5" stroke="${P.gold}" stroke-width="5"/>
    <path d="M58 74 C 70 48, 88 34, 104 30 C 88 48, 84 62, 90 76 C 76 66, 64 68, 58 74Z" fill="${P.tide}"/>${waves('#0b3550', P.tide, 98, 3)}`,
  whale: () => `<path d="M22 66 C 40 34, 96 28, 122 52 L142 34 L138 62 C 120 86, 52 92, 22 66Z" fill="#2a7fa8"/>
    <circle cx="48" cy="58" r="4" fill="${P.ink}"/><path d="M60 78 q30 10 58 -4" stroke="${P.tideHi}" fill="none" stroke-width="3"/>
    <path d="M84 30 q-4 -14 -14 -18 M92 30 q2 -14 12 -18" stroke="${P.foam}" fill="none" stroke-width="3"/>${waves('#0b3550', P.tide, 92, 5)}`,
  shell: () => `<path d="M80 92 L34 44 a52 52 0 0 1 92 0 Z" fill="#f2c9a0"/>
    <path d="M80 92 L48 34 M80 92 L80 26 M80 92 L112 34" stroke="#c98d5f" stroke-width="3"/>${waves('#0b3550', P.tide, 98, 3)}`,
  stair: () => `<path d="M18 96 h34 v-16 h30 v-16 h30 v-16 h30" fill="none" stroke="${P.gold}" stroke-width="8"/>
    ${moon(126, 26, 15)}${waves('#0b4a5e', P.tideHi, 78, 5)}`,
  knot: () => `<circle cx="80" cy="52" r="30" fill="none" stroke="${P.tideHi}" stroke-width="7"/>
    <circle cx="80" cy="52" r="15" fill="none" stroke="${P.tide}" stroke-width="6"/><path d="M56 76 L34 100 M104 76 L126 100" stroke="${P.tideHi}" stroke-width="6" stroke-linecap="round"/>`,
  coral: () => `<path d="M80 98 V52 M80 70 C 62 66, 52 52, 54 36 M80 62 C 98 58, 108 44, 106 28 M80 52 C 72 40, 74 28, 82 18" stroke="#ff8fa3" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="54" cy="34" r="7" fill="#ffb3c1"/><circle cx="106" cy="26" r="7" fill="#ffb3c1"/><circle cx="83" cy="16" r="7" fill="#ffd166"/>${waves('#12351f', P.thorn, 96, 4)}`,
  kelp: () => `<path d="M52 100 C 40 70, 64 52, 50 20 M82 100 C 72 66, 96 48, 82 14 M112 100 C 102 72, 124 56, 112 26" stroke="${P.thorn}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <circle cx="66" cy="44" r="4" fill="${P.foam}" opacity=".8"/><circle cx="98" cy="66" r="3" fill="${P.foam}" opacity=".8"/>`,
  thorn: () => `<path d="M80 100 C 74 66, 88 40, 80 12" stroke="${P.thorn}" stroke-width="7" fill="none"/>
    <path d="M80 66 L46 48 L78 82 M82 44 L116 28 L84 60" fill="${P.thornHi}"/>
    <circle cx="80" cy="14" r="11" fill="#e5486c"/><circle cx="80" cy="14" r="5" fill="${P.goldHi}"/>`,
  barnacle: () => `<circle cx="58" cy="66" r="26" fill="#d9c9a8"/><circle cx="102" cy="60" r="30" fill="#e8dcbc"/><circle cx="80" cy="40" r="20" fill="#cbb98f"/>
    <circle cx="102" cy="60" r="11" fill="#6b5a38"/><circle cx="58" cy="66" r="9" fill="#6b5a38"/><circle cx="80" cy="40" r="7" fill="#6b5a38"/>${waves('#12351f', P.thorn, 94, 4)}`,
  mangrove: () => `<path d="M80 58 V22 M80 40 C 60 36, 48 24, 46 12 M80 36 C 100 32, 112 20, 114 10" stroke="#4a7c3a" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M80 58 C 66 72, 52 84, 34 96 M80 58 C 80 76, 78 88, 74 100 M80 58 C 94 72, 108 84, 126 96" stroke="#6b4a2c" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${flame(80, 66, 0.45, '#ff8fa3', P.goldHi)}${waves('#0b3550', P.tide, 92, 4)}`,
  briar: () => `<path d="M20 92 C 50 40, 110 40, 140 92 M20 60 C 60 96, 100 96, 140 60" stroke="${P.thorn}" stroke-width="6" fill="none"/>
    <circle cx="52" cy="58" r="9" fill="#e5486c"/><circle cx="108" cy="58" r="9" fill="#e5486c"/><circle cx="80" cy="78" r="9" fill="#ff8fa3"/>`,
  urchin: () => rays('#3d2b52', 80, 54, 16, 42) + `<circle cx="80" cy="54" r="24" fill="#5b4378"/><circle cx="72" cy="48" r="4" fill="${P.foam}"/><circle cx="90" cy="48" r="4" fill="${P.foam}"/>`,
  chart: () => stars(20, 5) + `<path d="M28 78 L58 44 L92 58 L126 24" stroke="${P.starHi}" stroke-width="2.6" fill="none" stroke-dasharray="5 5"/>
    <circle cx="28" cy="78" r="5" fill="${P.goldHi}"/><circle cx="58" cy="44" r="4" fill="#fff"/><circle cx="92" cy="58" r="4" fill="#fff"/><circle cx="126" cy="24" r="6" fill="${P.goldHi}"/>${waves('#241a3e', P.star, 94, 4)}`,
  comet: () => `<circle cx="106" cy="34" r="17" fill="${P.goldHi}"/><path d="M96 44 L30 88 M104 50 L48 96 M92 36 L24 62" stroke="${P.star}" stroke-width="6" stroke-linecap="round" opacity=".85"/>${stars(12, 11)}`,
  anchor: () => `<circle cx="80" cy="20" r="9" fill="none" stroke="${P.gold}" stroke-width="5"/>
    <path d="M80 29 V88 M44 52 H116 M36 70 a46 46 0 0 0 88 0 M36 70 l-4 -16 M36 70 l16 -4 M124 70 l4 -16 M124 70 l-16 -4" stroke="${P.gold}" stroke-width="7" fill="none" stroke-linecap="round"/>${waves('#0b3550', P.tide, 96, 4)}`,
  eclipse: () => `<circle cx="80" cy="50" r="30" fill="${P.ink}" stroke="${P.goldHi}" stroke-width="4"/>${rays(P.gold, 80, 50, 12, 48)}${stars(10, 13)}`,
  compass: () => `<circle cx="80" cy="54" r="38" fill="#12283a" stroke="${P.gold}" stroke-width="4"/>
    <path d="M80 22 L90 54 L80 86 L70 54 Z" fill="${P.ember}"/><path d="M48 54 L80 44 L112 54 L80 64 Z" fill="${P.tideHi}"/><circle cx="80" cy="54" r="6" fill="${P.gold}"/>`,
  gull: () => `<path d="M28 52 q26 -24 52 0 q26 -24 52 0" stroke="${P.foam}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="52" r="7" fill="${P.foam}"/><path d="M80 59 l6 10 h-12 Z" fill="${P.gold}"/>${waves('#241a3e', P.star, 90, 5)}`,
  eye: () => `<path d="M16 54 Q80 8 144 54 Q80 100 16 54Z" fill="#eaf6ff"/><circle cx="80" cy="54" r="22" fill="${P.tide}"/><circle cx="80" cy="54" r="10" fill="${P.ink}"/>
    <path d="M60 66 q20 10 40 0" stroke="${P.tideHi}" fill="none" stroke-width="3"/>`,
};

const SKY = {
  ember: ['#2b1006', '#57200c'], tide: ['#06222f', '#0b4a5e'],
  thorn: ['#0d2410', '#1e4420'], star: ['#170f2e', '#33205e'],
};

export function cardArt(card) {
  const [a, b] = SKY[card.suit];
  const motif = (MOTIFS[card.motif] || MOTIFS.wave)();
  return `<svg viewBox="0 0 160 110" class="card-art-svg" aria-hidden="true">
    <defs><linearGradient id="sky-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
    <rect width="160" height="110" fill="url(#sky-${card.id})"/>${stars(8, card.id.length * 3)}${motif}</svg>`;
}

// Painted busts for the three keepers and the captain, drawn as layered SVG.
export function portrait(kind, hue) {
  const robe = kind === 'king' ? '#0e3a4d' : kind === 'widow' ? '#1e4420' : kind === 'captain' ? '#5e2a12' : '#3a2c12';
  const head = kind === 'widow'
    ? `<path d="M50 8 q30 -8 34 26 l4 44 h-72 l4 -44 q4 -26 30 -26Z" fill="#14260f"/>
       <ellipse cx="52" cy="42" rx="21" ry="25" fill="#e8c39a"/>
       <path d="M31 40 q21 -30 42 0 q-6 -22 -21 -22 q-15 0 -21 22Z" fill="#223d16"/>
       <circle cx="44" cy="44" r="2.6" fill="#14260f"/><circle cx="60" cy="44" r="2.6" fill="#14260f"/>
       <path d="M45 58 q7 4 14 0" stroke="#8a4a3a" stroke-width="2.4" fill="none"/>
       <circle cx="78" cy="30" r="8" fill="#e5486c"/><circle cx="78" cy="30" r="3.4" fill="${P.goldHi}"/>`
    : `<ellipse cx="52" cy="44" rx="22" ry="26" fill="${kind === 'king' ? '#b9d6de' : '#e8c39a'}"/>
       <path d="M30 78 q22 16 44 0 l-4 22 h-36Z" fill="${kind === 'king' ? '#dff3f8' : '#6b4a2c'}"/>
       <circle cx="44" cy="44" r="2.8" fill="${P.ink}"/><circle cx="60" cy="44" r="2.8" fill="${P.ink}"/>
       <path d="M38 36 q6 -4 12 0 M54 36 q6 -4 12 0" stroke="${P.ink}" stroke-width="2.4" fill="none"/>`;
  const hat = kind === 'king' ? crown(52, 16, 0.72)
    : kind === 'captain' ? `<path d="M24 30 q28 -20 56 0 l-6 8 h-44Z" fill="#22303d"/><circle cx="52" cy="22" r="6" fill="${P.gold}"/>`
    : kind === 'keeper' ? `<path d="M28 28 h48 l-8 -16 h-32Z" fill="#4a3418"/>` : '';
  const prop = kind === 'keeper'
    ? `<rect x="78" y="52" width="20" height="30" rx="5" fill="#12283a" stroke="${P.gold}" stroke-width="2.4"/>${flame(88, 68, 0.42, P.ember, P.goldHi)}`
    : kind === 'captain' ? `<path d="M84 52 v34 M70 64 h28 M66 78 a20 20 0 0 0 40 0" stroke="${P.gold}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : kind === 'widow' ? `<path d="M84 96 C 80 70, 92 52, 86 34" stroke="${P.thorn}" stroke-width="4" fill="none"/><circle cx="86" cy="32" r="7" fill="#e5486c"/>`
    : `<path d="M86 96 V40" stroke="${P.gold}" stroke-width="4"/>${crown(86, 30, 0.4)}`;
  return `<svg viewBox="0 0 104 104" class="portrait-svg" aria-hidden="true">
    <defs><radialGradient id="pg-${kind}" cx=".5" cy=".35" r=".85">
      <stop offset="0" stop-color="${hue}" stop-opacity=".55"/><stop offset="1" stop-color="#06121e"/></radialGradient></defs>
    <rect width="104" height="104" fill="url(#pg-${kind})"/>${stars(7, kind.length * 5)}
    <path d="M8 104 C 14 78, 34 70, 52 70 C 70 70, 90 78, 96 104Z" fill="${robe}"/>
    <path d="M38 74 l14 14 l14 -14" stroke="${P.gold}" stroke-width="3" fill="none"/>
    ${head}${hat}${prop}</svg>`;
}

// The sunken court behind every screen: moon, towers, bells, layered sea.
export function backdrop() {
  return `<svg class="backdrop-svg" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sea-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#04101d"/><stop offset=".55" stop-color="#07283a"/><stop offset="1" stop-color="#0a3d4d"/>
      </linearGradient>
      <radialGradient id="moon-glow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#sea-sky)"/>
    ${Array.from({ length: 90 }, (_, i) => {
      const x = (i * 137 + 41) % 1280, y = (i * 89 + 23) % 430;
      return `<circle cx="${x}" cy="${y}" r="${i % 5 === 0 ? 2 : 1.2}" fill="#fff" opacity="${0.35 + (i % 4) * 0.14}"/>`;
    }).join('')}
    <circle cx="1050" cy="120" r="150" fill="url(#moon-glow)"/>
    ${moon(1050, 120, 54)}
    <g fill="#051826">
      <path d="M60 640 V300 l36 -44 36 44 v340Z"/><path d="M150 640 V400 l28 -34 28 34 v240Z"/>
      <path d="M1074 640 V360 l32 -40 32 40 v280Z"/><path d="M1160 640 V450 l24 -30 24 30 v190Z"/>
      <path d="M560 640 V470 l26 -32 26 32 v170Z"/>
    </g>
    <g fill="#ffd166" opacity=".85">
      <rect x="88" y="340" width="10" height="16"/><rect x="88" y="400" width="10" height="16"/>
      <rect x="1100" y="410" width="10" height="16"/><rect x="584" y="510" width="9" height="14"/>
      <rect x="172" y="450" width="8" height="13"/><rect x="1180" y="500" width="8" height="12"/>
    </g>
    <g opacity=".5">${bell(96, 286, 0.8)}${bell(1106, 346, 0.7)}</g>
    <path d="M0 640 q80 -22 160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 V800 H0Z" fill="#0b4a5e" opacity=".65"/>
    <path d="M0 692 q80 -20 160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 V800 H0Z" fill="#083a4d" opacity=".8"/>
    <path d="M0 640 q80 -22 160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0" fill="none" stroke="#7fe3f5" stroke-width="2.4" opacity=".55"/>
    <ellipse cx="1050" cy="700" rx="120" ry="12" fill="#ffe9a8" opacity=".14"/>
  </svg>`;
}

export function relicIcon(icon) {
  const map = { bell, crown, thorn: () => MOTIFS.thorn(), lantern: () => MOTIFS.lantern(), coral: () => MOTIFS.coral(), compass: () => MOTIFS.compass(), anchor: () => MOTIFS.anchor(), flame: () => MOTIFS.flame() };
  const draw = map[icon] || MOTIFS.wave;
  const inner = icon === 'bell' ? bell(80, 54, 1.1) : icon === 'crown' ? crown(80, 54, 1.1) : draw();
  return `<svg viewBox="0 0 160 110" class="relic-svg" aria-hidden="true"><rect width="160" height="110" fill="#0a2436"/>${inner}</svg>`;
}
