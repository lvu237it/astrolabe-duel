/**
 * Tactical AI for Vespera, Clockwork Archivist.
 * Evaluates hand combinations to maximize Resonance, Counter-Break, and survival.
 */

import { previewCardBonuses } from './engine.js';

/**
 * Scores a candidate card for the opponent based on current board state.
 */
function scoreCandidate(state, card) {
  const opp = state.opponent;
  const player = state.player;
  const { resonance, counterBreak } = previewCardBonuses(state, 'opponent', card);

  let score = card.power * 2;
  if (resonance) score += 6;
  if (counterBreak) score += 7;

  // Value Ward more when opponent is low HP
  if (opp.hp <= 12 && card.ward > 0) score += card.ward * 1.5;

  // Value Heal more when damaged
  if (opp.hp < opp.maxHp - 3 && card.heal > 0) score += card.heal * 1.8;

  // Value lethal damage above everything
  const effectiveDmg = card.damage + (resonance && card.suit === 'pyre' ? 2 : 0) + (counterBreak ? 3 : 0);
  if (effectiveDmg >= player.hp + player.ward) {
    score += 100;
  }

  // Prefer playing telegraphed intent card if affordable so counterplay feels fair
  if (opp.intentCard && opp.intentCard.uid === card.uid) {
    score += 3;
  }

  return score;
}

/**
 * Picks the single best next card for the opponent to play, or null if none affordable.
 */
export function chooseOpponentPlay(state) {
  const opp = state.opponent;
  const affordable = opp.hand.filter((c) => c.cost <= opp.mana);
  if (affordable.length === 0) return null;

  let bestCard = affordable[0];
  let bestScore = -Infinity;

  for (const card of affordable) {
    const s = scoreCandidate(state, card);
    if (s > bestScore) {
      bestScore = s;
      bestCard = card;
    }
  }
  return bestCard;
}
