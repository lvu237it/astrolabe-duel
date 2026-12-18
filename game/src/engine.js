/**
 * Core rules engine for Astrolabe: Four-Suit Duel.
 * Manages match state, mana, Resonance, Counter-Break, Cycling, and Win/Loss.
 */

import { SUITS, createDeck, createRng, isCounterSuit } from './cards.js';

export const MAX_HP = 25;
export const MAX_HAND = 6;
export const MAX_MANA_CAP = 6;

/**
 * Creates a fresh match state with both decks shuffled and starting hands dealt.
 */
export function createMatchState(seed = Date.now(), relicId = 'sunfire_lens') {
  const rng = createRng(seed);
  const playerDeck = createDeck(rng, 'p');
  const opponentDeck = createDeck(rng, 'o');

  const state = {
    screen: 'play', // 'title' | 'play' | 'win' | 'loss'
    seed,
    relicId,
    rng,
    round: 1,
    turn: 'player', // 'player' | 'opponent'
    phaseText: 'Your Turn — Play cards or Cycle',
    arenaCard: null, // Last played card in center clash zone
    arenaOwner: null, // 'player' | 'opponent'
    arenaHistory: [], // Up to 3 recent cards in center
    cycleMode: false,
    showRules: false,
    chainPips: 0, // 0..2 Astral Chain meter; 2 triggers Astral Surge
    sunfireUsedThisTurn: false,
    stats: {
      resonances: 0,
      counterBreaks: 0,
      damageDealt: 0,
      cardsPlayed: 0,
    },
    player: {
      name: 'Astral Tactician',
      hp: MAX_HP,
      maxHp: MAX_HP,
      ward: relicId === 'clockwork_aegis' ? 4 : 0,
      mana: 3,
      maxMana: 3,
      cycledThisTurn: false,
      sapped: 0, // Reduces next attack damage
      deck: playerDeck,
      hand: [],
      discard: [],
    },
    opponent: {
      name: 'Vespera, Clockwork Archivist',
      hp: MAX_HP,
      maxHp: MAX_HP,
      ward: 0,
      mana: 3,
      maxMana: 3,
      cycledThisTurn: false,
      sapped: 0,
      deck: opponentDeck,
      hand: [],
      discard: [],
      intentCard: null, // Telegraphed next lead card for counterplay
    },
    log: ['Match begun! Play a card or match the Arena suit for Resonance.'],
  };

  drawCards(state.player, 4, rng);
  drawCards(state.opponent, 4, rng);
  pickOpponentIntent(state);

  return state;
}

/**
 * Draws `count` cards for a side, reshuffling discard into deck if needed.
 */
export function drawCards(side, count, rng = Math.random) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (side.hand.length >= MAX_HAND) break;
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck.push(...side.discard.splice(0));
      for (let k = side.deck.length - 1; k > 0; k--) {
        const j = Math.floor(rng() * (k + 1));
        [side.deck[k], side.deck[j]] = [side.deck[j], side.deck[k]];
      }
    }
    const card = side.deck.pop();
    if (card) {
      side.hand.push(card);
      drawn.push(card);
    }
  }
  return drawn;
}

/**
 * Chooses the opponent's visible telegraphed intent card from its hand.
 */
export function pickOpponentIntent(state) {
  const opp = state.opponent;
  if (opp.hand.length === 0) {
    opp.intentCard = null;
    return;
  }
  const affordable = opp.hand.filter((c) => c.cost <= opp.maxMana);
  const pool = affordable.length > 0 ? affordable : opp.hand;
  // Prefer highest power card as the visible lead intent
  let best = pool[0];
  for (const c of pool) {
    if (c.power > best.power) best = c;
  }
  opp.intentCard = best;
}

/**
 * Evaluates whether playing `card` by `actorKey` triggers Resonance or Counter-Break.
 */
export function previewCardBonuses(state, actorKey, card) {
  const resonance = Boolean(state.arenaCard && state.arenaCard.suit === card.suit);
  let counterBreak = false;
  if (actorKey === 'player' && state.opponent.intentCard) {
    counterBreak = isCounterSuit(card.suit, state.opponent.intentCard.suit);
  } else if (actorKey === 'opponent' && state.arenaCard) {
    counterBreak = isCounterSuit(card.suit, state.arenaCard.suit);
  }
  return { resonance, counterBreak };
}

/**
 * Plays a card from hand for `actorKey` ('player' | 'opponent').
 * Returns an outcome object describing events for UI animations and audio.
 */
export function playCard(state, actorKey, cardUid) {
  if (state.screen !== 'play') return { ok: false, reason: 'match_over' };
  const actor = state[actorKey];
  const targetKey = actorKey === 'player' ? 'opponent' : 'player';
  const target = state[targetKey];

  const idx = actor.hand.findIndex((c) => c.uid === cardUid);
  if (idx === -1) return { ok: false, reason: 'not_in_hand' };
  const card = actor.hand[idx];
  if (card.cost > actor.mana) return { ok: false, reason: 'no_mana' };

  actor.mana -= card.cost;
  actor.hand.splice(idx, 1);

  const { resonance, counterBreak } = previewCardBonuses(state, actorKey, card);

  let dmg = card.damage;
  let wardGain = card.ward;
  let healGain = card.heal;
  let drawGain = card.draw;
  const sapGain = card.sap;

  // Apply sapped penalty to attack damage
  if (dmg > 0 && actor.sapped > 0) {
    dmg = Math.max(1, dmg - actor.sapped);
    actor.sapped = 0;
  }

  // Resonance bonus by suit
  if (resonance) {
    if (card.suit === 'pyre') dmg += 2;
    if (card.suit === 'verdant') healGain += 2;
    if (card.suit === 'tide') drawGain += 1;
    if (card.suit === 'bastion') wardGain += 3;
    if (actorKey === 'player') {
      state.stats.resonances += 1;
      state.chainPips += 1;
      if (state.relicId === 'aether_prism' && state.stats.resonances % 2 === 0) {
        actor.mana += 1;
      }
    }
  }

  // Sunfire Lens relic: first Pyre or Counter-Break each turn deals +2 damage
  if (
    actorKey === 'player' &&
    state.relicId === 'sunfire_lens' &&
    !state.sunfireUsedThisTurn &&
    (card.suit === 'pyre' || counterBreak) &&
    dmg > 0
  ) {
    dmg += 2;
    state.sunfireUsedThisTurn = true;
  }

  // Astral Surge when player reaches 2 Chain Pips
  let astralSurge = false;
  if (actorKey === 'player' && state.chainPips >= 2) {
    state.chainPips = 0;
    astralSurge = true;
    dmg += 2;
    wardGain += 2;
  }

  // Counter-Break bonus
  let shatteredWard = 0;
  if (counterBreak) {
    dmg += 3;
    if (target.ward > 0) {
      shatteredWard = Math.ceil(target.ward / 2);
      target.ward = Math.max(0, target.ward - shatteredWard);
    }
    if (actorKey === 'player') state.stats.counterBreaks += 1;
  }

  // Apply Ward & Heal to actor
  if (wardGain > 0) actor.ward += wardGain;
  if (healGain > 0) actor.hp = Math.min(actor.maxHp, actor.hp + healGain);

  // Apply Sap to target
  if (sapGain > 0) target.sapped += sapGain;

  // Apply Damage to target (Ward absorbs first)
  let wardAbsorbed = 0;
  let hpLost = 0;
  if (dmg > 0) {
    wardAbsorbed = Math.min(target.ward, dmg);
    target.ward -= wardAbsorbed;
    hpLost = dmg - wardAbsorbed;
    target.hp = Math.max(0, target.hp - hpLost);
    if (actorKey === 'player') state.stats.damageDealt += dmg;
  }

  if (actorKey === 'player') state.stats.cardsPlayed += 1;

  // Draw cards
  if (drawGain > 0) drawCards(actor, drawGain, state.rng);

  // Move previous arena card to its owner's discard, place new card in Arena
  if (state.arenaCard && state.arenaOwner) {
    state[state.arenaOwner].discard.push(state.arenaCard);
  }
  state.arenaCard = card;
  state.arenaOwner = actorKey;
  state.arenaHistory.push({ card, owner: actorKey, resonance, counterBreak });
  if (state.arenaHistory.length > 3) state.arenaHistory.shift();

  // Clear opponent intent if opponent just played it
  if (actorKey === 'opponent' && state.opponent.intentCard?.uid === card.uid) {
    state.opponent.intentCard = null;
  }

  // Build log message
  const tags = [];
  if (resonance) tags.push(`RESONANCE (${SUITS[card.suit].resonanceText})`);
  if (counterBreak) tags.push('COUNTER-BREAK (+3 DMG)');
  const tagStr = tags.length > 0 ? ` [${tags.join(' + ')}]` : '';
  const who = actorKey === 'player' ? 'You' : 'Vespera';
  state.log.unshift(`${who} played ${card.name}${tagStr}`);
  if (state.log.length > 5) state.log.pop();

  // Check Win/Loss
  if (state.opponent.hp <= 0) {
    state.screen = 'win';
    state.phaseText = 'Victory! Vespera has been defeated.';
  } else if (state.player.hp <= 0) {
    state.screen = 'loss';
    state.phaseText = 'Defeat! Your life fell to zero.';
  }

  return {
    ok: true,
    card,
    actorKey,
    targetKey,
    resonance,
    counterBreak,
    astralSurge,
    dmg,
    hpLost,
    wardAbsorbed,
    shatteredWard,
    wardGain,
    healGain,
    drawGain,
    sapGain,
  };
}

/**
 * Cycles one card from player's hand: discard it to gain +1 Mana and draw 1 card.
 */
export function cyclePlayerCard(state, cardUid) {
  if (state.screen !== 'play' || state.turn !== 'player') return { ok: false };
  const p = state.player;
  if (p.cycledThisTurn) return { ok: false, reason: 'already_cycled' };
  const idx = p.hand.findIndex((c) => c.uid === cardUid);
  if (idx === -1) return { ok: false };

  const [card] = p.hand.splice(idx, 1);
  p.discard.push(card);
  p.cycledThisTurn = true;
  state.cycleMode = false;
  p.mana = Math.min(p.maxMana + 1, p.mana + 1);
  if (state.relicId === 'clockwork_aegis') p.ward += 1;
  drawCards(p, 1, state.rng);

  state.log.unshift(`Cycled ${card.name} for +1 Mana & 1 Card.`);
  if (state.log.length > 5) state.log.pop();
  return { ok: true, card };
}

/**
 * Ends the current turn and transitions to the other side.
 */
export function beginNextTurn(state) {
  if (state.screen !== 'play') return;

  if (state.turn === 'player') {
    state.turn = 'opponent';
    state.cycleMode = false;
    const opp = state.opponent;
    opp.maxMana = Math.min(MAX_MANA_CAP, opp.maxMana + (state.round > 1 ? 1 : 0));
    opp.mana = opp.maxMana;
    opp.cycledThisTurn = false;
    opp.ward = Math.floor(opp.ward * 0.5); // Ward decays by half each turn
    drawCards(opp, 2, state.rng);
    state.phaseText = 'Vespera is calculating her play...';
  } else {
    state.turn = 'player';
    state.round += 1;
    const p = state.player;
    p.maxMana = Math.min(MAX_MANA_CAP, p.maxMana + 1);
    p.mana = p.maxMana;
    p.cycledThisTurn = false;
    state.sunfireUsedThisTurn = false;
    p.ward = Math.floor(p.ward * 0.5);
    drawCards(p, 2, state.rng);
    pickOpponentIntent(state);
    state.phaseText = `Round ${state.round} — Your Turn`;
  }
}
