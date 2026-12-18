// Tidebound opponent brain: greedy one-ply planning with tide awareness.
// The keeper telegraphs an intent — the card it most wants to play next —
// so pushing the tide to reveal its hand is information you can act on.

export function scoreCardForAi(card, state) {
  const fx = card.fx;
  let score = 0;
  score += (fx.dmg || 0) * 1.35;
  score += (fx.poison || 0) * 2.1;
  score += (fx.shield || 0) * (state.ai.hp < state.ai.maxHp * 0.45 ? 0.95 : 0.55);
  score += (fx.heal || 0) * (state.ai.hp < state.ai.maxHp * 0.5 ? 1.1 : 0.25);
  score += (fx.draw || 0) * 1.6;
  score += (fx.energy || 0) * 1.4;
  // Tide is worth more near the thresholds that flip who reads whose hand.
  const tideAfter = state.tide - (fx.tide || 0);
  if (fx.tide) {
    score += fx.tide * 1.15;
    if (state.tide >= 3 && tideAfter < 3) score += 4.5; // hide its hand again
    if (tideAfter <= -3) score += 3.5; // start reading the player's hand
    if (tideAfter <= -6) score += 3;
  }
  if ((fx.dmg || 0) >= state.player.hp + state.player.shield) score += 60; // lethal
  if (state.ai.hp <= 8 && fx.shield) score += 3;
  score -= card.cost * 0.35;
  return score;
}

// Plan a whole turn: repeatedly take the best affordable card, favouring
// Surge pairs, until energy or cards run out.
export function planAiTurn(state) {
  const hand = [...state.ai.hand];
  let energy = state.ai.energy;
  const playedSuits = [];
  const plan = [];
  for (;;) {
    let best = null, bestScore = 0.4;
    for (const card of hand) {
      if (card.cost > energy) continue;
      let s = scoreCardForAi(card, state);
      if (playedSuits.includes(card.suit)) s += 2.2; // chase the Surge
      if (s > bestScore) { bestScore = s; best = card; }
    }
    if (!best) break;
    plan.push(best);
    playedSuits.push(best.suit);
    energy -= best.cost;
    hand.splice(hand.indexOf(best), 1);
    if (plan.length >= 5) break;
  }
  return plan;
}

// The telegraphed intent shown on the table before the keeper acts.
export function aiIntent(state) {
  if (!state.ai.hand.length) return null;
  const affordable = state.ai.hand.filter((c) => c.cost <= Math.max(state.ai.energy, 4));
  const pool = affordable.length ? affordable : state.ai.hand;
  const best = pool.reduce((a, b) => (scoreCardForAi(b, state) > scoreCardForAi(a, state) ? b : a));
  const fx = best.fx;
  const bits = [];
  if (fx.dmg) bits.push(`${fx.dmg} damage`);
  if (fx.poison) bits.push(`poison ${fx.poison}`);
  if (fx.tide) bits.push(`tide −${fx.tide}`);
  if (fx.shield) bits.push(`${fx.shield} shield`);
  if (fx.heal) bits.push(`heal ${fx.heal}`);
  if (fx.draw) bits.push(`draw ${fx.draw}`);
  return { card: best, label: bits.join(' · ') || 'waits' };
}
