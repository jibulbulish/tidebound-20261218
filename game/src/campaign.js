// Tidebound campaign: three duels up the drowned stair.
// Between duels you draft a card and take a relic, so the deck you finish
// with is one you built, not one you were handed.

export const OPPONENTS = [
  {
    id: 'lantern-keeper',
    name: 'The Lantern Keeper',
    title: 'first keeper of the sunken stair',
    hp: 26,
    portrait: 'keeper',
    hue: '#ffb454',
    deckBias: ['ember-brand', 'lantern-oil', 'signal-flare', 'harbour-bell', 'green-bell', 'omen-gull'],
    taunt: '“Mind the step. Everyone minds it, once.”',
    defeatLine: 'His lantern gutters, then — politely — goes out.',
  },
  {
    id: 'widow',
    name: 'The Widow of the Reef',
    title: 'gardener of the waterline',
    hp: 32,
    portrait: 'widow',
    hue: '#8fd14f',
    deckBias: ['kelp-snare', 'widow-thorn', 'saltbriar', 'coral-ward', 'widow-candle', 'mangrove-heart'],
    taunt: '“I plant thorns for sailors. You look plantable.”',
    defeatLine: 'She prunes one last rose and lets you pass.',
  },
  {
    id: 'drowned-king',
    name: 'The Drowned King',
    title: 'keeper of the sunken court',
    hp: 38,
    portrait: 'king',
    hue: '#39c2d7',
    deckBias: ['ninth-wave', 'pyre-names', 'moonpull', 'drowned-stair', 'crown-ember', 'crown-of-stars'],
    taunt: '“The sea took my court. Tonight it gives it back — to one of us.”',
    defeatLine: 'He bows beneath the ninth wave, and the court rises dripping into moonlight.',
  },
];

export const RELICS = [
  { id: 'brass-bell', name: 'Brass Bell', icon: 'bell', text: '+1 energy on your first turn of each duel.' },
  { id: 'salt-crown', name: 'Salt Crown', icon: 'crown', text: 'Every duel starts with the tide at +2, in your favour.' },
  { id: 'widow-thread', name: "Widow's Thread", icon: 'thorn', text: 'Your poison bites for +1 each round.' },
  { id: 'lantern-oil-relic', name: 'Lantern Oil', icon: 'lantern', text: 'Draw +1 card on your first turn of each duel.' },
  { id: 'coral-heart', name: 'Coral Heart', icon: 'coral', text: '+6 maximum life, and heal 6 now.' },
  { id: 'star-compass', name: 'Star Compass', icon: 'compass', text: 'Every Surge also draws a card.' },
  { id: 'tide-anchor', name: 'Tide Anchor', icon: 'anchor', text: 'The tide can never fall below −2 against you.' },
  { id: 'ember-seal', name: 'Ember Seal', icon: 'flame', text: 'Your first Ember card each turn deals +2 damage.' },
];

// Draft offers favour cards you do not already run three copies of.
export function draftOffers(pool, deckIds, rng, count = 3) {
  const counts = {};
  for (const id of deckIds) counts[id] = (counts[id] || 0) + 1;
  const weighted = pool.flatMap((c) => {
    const base = c.rarity === 'rare' ? 2 : c.rarity === 'uncommon' ? 3 : 4;
    const w = Math.max(1, base - (counts[c.id] || 0));
    return Array(w).fill(c);
  });
  const offers = [];
  while (offers.length < count && weighted.length) {
    const pick = weighted[Math.floor(rng() * weighted.length)];
    if (!offers.includes(pick)) offers.push(pick);
  }
  return offers;
}

export function relicOffers(owned, rng, count = 3) {
  const left = RELICS.filter((r) => !owned.includes(r.id));
  const offers = [];
  while (offers.length < Math.min(count, left.length)) {
    const pick = left[Math.floor(rng() * left.length)];
    if (!offers.includes(pick)) offers.push(pick);
  }
  return offers;
}
