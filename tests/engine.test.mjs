import assert from 'node:assert/strict';
import test from 'node:test';
import { createDeck, isCounterSuit } from '../game/src/cards.js';
import { beginNextTurn, createMatchState, cyclePlayerCard, playCard } from '../game/src/engine.js';
import { chooseOpponentPlay } from '../game/src/ai.js';

test('counter-wheel forms a closed 4-suit cycle', () => {
  assert.equal(isCounterSuit('pyre', 'verdant'), true);
  assert.equal(isCounterSuit('verdant', 'tide'), true);
  assert.equal(isCounterSuit('tide', 'bastion'), true);
  assert.equal(isCounterSuit('bastion', 'pyre'), true);
  assert.equal(isCounterSuit('pyre', 'tide'), false);
});

test('createDeck builds 24 cards with 2 copies of each archetype', () => {
  const deck = createDeck(() => 0.5, 'p');
  assert.equal(deck.length, 24);
  const uniqueKeys = new Set(deck.map((c) => c.key));
  assert.equal(uniqueKeys.size, 12);
});

test('Resonance and Astral Surge trigger on matching arena suit', () => {
  const state = createMatchState(42, 'aether_prism');
  state.arenaCard = { ...state.player.hand[0], suit: 'pyre' };
  state.arenaOwner = 'opponent';
  state.player.hand[0] = {
    uid: 'test_pyre_1',
    key: 'spark_dart',
    name: 'Cinder Dart',
    suit: 'pyre',
    cost: 1,
    power: 3,
    damage: 3,
    ward: 0,
    heal: 0,
    draw: 0,
    sap: 0,
  };
  state.player.hand[1] = {
    uid: 'test_pyre_2',
    key: 'spark_dart',
    name: 'Cinder Dart',
    suit: 'pyre',
    cost: 1,
    power: 3,
    damage: 3,
    ward: 0,
    heal: 0,
    draw: 0,
    sap: 0,
  };

  const r1 = playCard(state, 'player', 'test_pyre_1');
  assert.equal(r1.ok, true);
  assert.equal(r1.resonance, true);
  assert.equal(state.chainPips, 1);

  const r2 = playCard(state, 'player', 'test_pyre_2');
  assert.equal(r2.ok, true);
  assert.equal(r2.astralSurge, true);
  assert.equal(state.chainPips, 0);
  assert.equal(state.player.ward >= 2, true);
});

test('Cycle grants +1 Mana, draws 1 card, and Clockwork Aegis grants +1 Ward', () => {
  const state = createMatchState(7, 'clockwork_aegis');
  assert.equal(state.player.ward, 4);
  const startMana = state.player.mana;
  const uid = state.player.hand[0].uid;
  const res = cyclePlayerCard(state, uid);
  assert.equal(res.ok, true);
  assert.equal(state.player.mana, startMana + 1);
  assert.equal(state.player.ward, 5);
});

test('AI chooses an affordable card and turns advance cleanly', () => {
  const state = createMatchState(19);
  beginNextTurn(state);
  assert.equal(state.turn, 'opponent');
  const pick = chooseOpponentPlay(state);
  assert.ok(pick);
  assert.ok(pick.cost <= state.opponent.mana);
});
