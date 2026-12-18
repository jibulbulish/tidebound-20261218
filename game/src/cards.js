// The four suits of the drowned court and the thirty-card deck both duelists draw from.
// Ember strikes, Tide moves the shared tide, Thorn guards and festers, Star bends luck.
export const SUITS = {
  ember: { glyph: '♨', label: 'EMBER', word: 'strike' },
  tide: { glyph: '≋', label: 'TIDE', word: 'push' },
  thorn: { glyph: '♧', label: 'THORN', word: 'guard' },
  star: { glyph: '✦', label: 'STAR', word: 'luck' },
};

// effect fields: dmg, tide (toward the player of the card), shield, heal, draw, poison, energy
export const CARDS = [
  { id: 'ember-brand', suit: 'ember', name: 'Ember Brand', cost: 1, dmg: 4, text: 'Deal 4 damage.' },
  { id: 'cinder-volley', suit: 'ember', name: 'Cinder Volley', cost: 2, dmg: 7, text: 'Deal 7 damage.' },
  { id: 'lantern-flare', suit: 'ember', name: 'Lantern Flare', cost: 2, dmg: 5, draw: 1, text: 'Deal 5 damage. Draw a card.' },
  { id: 'pyre-of-names', suit: 'ember', name: 'Pyre of Names', cost: 4, dmg: 12, rare: true, text: 'Deal 12 damage. The court remembers.' },
  { id: 'kindled-oath', suit: 'ember', name: 'Kindled Oath', cost: 1, dmg: 2, energy: 1, text: 'Deal 2 damage. Gain 1 energy.' },
  { id: 'ashen-rite', suit: 'ember', name: 'Ashen Rite', cost: 3, dmg: 8, heal: 3, text: 'Deal 8 damage. Mend 3 life.' },

  { id: 'rising-tide', suit: 'tide', name: 'Rising Tide', cost: 1, tide: 2, text: 'Push the tide 2 toward you.' },
  { id: 'undertow', suit: 'tide', name: 'Undertow', cost: 2, tide: 2, dmg: 4, text: 'Push the tide 2. Deal 4 damage.' },
  { id: 'moonpull', suit: 'tide', name: 'Moonpull', cost: 2, tide: 3, draw: 1, text: 'Push the tide 3. Draw a card.' },
  { id: 'drown-the-bell', suit: 'tide', name: 'Drown the Bell', cost: 3, tide: 2, dmg: 6, rare: true, text: 'Push the tide 2. Deal 6 damage.' },
  { id: 'salt-psalm', suit: 'tide', name: 'Salt Psalm', cost: 1, tide: 1, heal: 4, text: 'Push the tide 1. Mend 4 life.' },
  { id: 'ninth-wave', suit: 'tide', name: 'The Ninth Wave', cost: 5, tide: 4, dmg: 9, rare: true, text: 'Push the tide 4. Deal 9 damage.' },

  { id: 'barnacle-aegis', suit: 'thorn', name: 'Barnacle Aegis', cost: 1, shield: 6, text: 'Gain 6 shield.' },
  { id: 'coral-ward', suit: 'thorn', name: 'Coral Ward', cost: 2, shield: 9, draw: 1, text: 'Gain 9 shield. Draw a card.' },
  { id: 'widows-thorn', suit: 'thorn', name: "Widow's Thorn", cost: 2, dmg: 3, poison: 3, text: 'Deal 3 damage. Poison 3.' },
  { id: 'kelp-snare', suit: 'thorn', name: 'Kelp Snare', cost: 1, poison: 2, shield: 3, text: 'Poison 2. Gain 3 shield.' },
  { id: 'reef-heart', suit: 'thorn', name: 'Reef Heart', cost: 3, shield: 8, heal: 5, text: 'Gain 8 shield. Mend 5 life.' },
  { id: 'black-bloom', suit: 'thorn', name: 'Black Bloom', cost: 4, poison: 5, dmg: 4, rare: true, text: 'Deal 4 damage. Poison 5.' },

  { id: 'star-chart', suit: 'star', name: 'Star Chart', cost: 1, draw: 2, text: 'Draw 2 cards.' },
  { id: 'omens-price', suit: 'star', name: "Omen's Price", cost: 2, draw: 2, energy: 1, text: 'Draw 2 cards. Gain 1 energy.' },
  { id: 'gilded-comet', suit: 'star', name: 'Gilded Comet', cost: 3, dmg: 6, draw: 1, text: 'Deal 6 damage. Draw a card.' },
  { id: 'second-dawn', suit: 'star', name: 'Second Dawn', cost: 3, heal: 9, rare: true, text: 'Mend 9 life.' },
  { id: 'fated-current', suit: 'star', name: 'Fated Current', cost: 2, tide: 2, shield: 5, text: 'Push the tide 2. Gain 5 shield.' },
  { id: 'crown-of-pearls', suit: 'star', name: 'Crown of Pearls', cost: 5, dmg: 8, heal: 6, draw: 1, rare: true, text: 'Deal 8, mend 6, draw a card.' },
];

const byId = new Map(CARDS.map((c) => [c.id, c]));
export const cardById = (id) => byId.get(id);

// A 30-card deck: every design once, the six cheap staples twice.
export function buildDeck(rng) {
  const ids = CARDS.map((c) => c.id);
  for (const id of ['ember-brand', 'rising-tide', 'barnacle-aegis', 'star-chart', 'kindled-oath', 'salt-psalm']) ids.push(id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

// Small deterministic RNG so ?seed= replays the same duel (and screenshots are stable).
export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
