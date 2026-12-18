/**
 * Entry point for Astrolabe: Four-Suit Duel.
 * Wires canvas sizing, pointer/keyboard input, AI turn pacing, and rendering.
 */

import { chooseOpponentPlay } from './ai.js';
import { CardMotion } from './anim.js';
import { sound } from './audio.js';
import { SUITS } from './cards.js';
import { EffectsManager } from './effects.js';
import { beginNextTurn, createMatchState, cyclePlayerCard, playCard } from './engine.js';
import { renderGame } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const effects = new EffectsManager();
const motion = new CardMotion();
let state = createMatchState(1);
state.screen = 'title';

let view = { width: window.innerWidth, height: window.innerHeight, dpr: 1 };
let hitboxes = [];
let hoverId = null;
let aiTimer = 0;

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  view = { width, height, dpr };
}

function startNewMatch(seed = Date.now()) {
  const chosenRelic = state.relicId || 'sunfire_lens';
  effects.reset();
  state = createMatchState(seed, chosenRelic);
  state.screen = 'play';
  aiTimer = 0;
  announce('Match started. Your turn.');
}

function applyPlayFeedback(outcome) {
  if (!outcome || !outcome.ok) return;
  const { card, targetKey, resonance, counterBreak, astralSurge, dmg, wardGain, healGain } = outcome;
  const W = view.width;
  const H = view.height;
  const suitColor = SUITS[card.suit].color;

  sound.cardPlay();
  if (astralSurge) {
    sound.resonance();
    effects.triggerShake(12);
    effects.spawnBurst(W * 0.5, H * 0.48, '#38bdf8', 28, 280);
    effects.spawnFloater(W * 0.5, H * 0.31, 'ASTRAL SURGE! (+2 DMG / +2 WARD)', '#7dd3fc', 22);
  }
  if (counterBreak) {
    sound.counterBreak();
    effects.triggerShake(11);
    effects.spawnBurst(W * 0.5, H * 0.48, '#fbbf24', 24, 260);
    effects.spawnFloater(W * 0.5, H * 0.36, 'COUNTER-BREAK!', '#fbbf24', 24);
  } else if (resonance) {
    sound.resonance();
    effects.spawnBurst(W * 0.5, H * 0.48, suitColor, 18, 210);
    effects.spawnFloater(W * 0.5, H * 0.39, 'RESONANCE!', '#38bdf8', 20);
  } else {
    effects.spawnBurst(W * 0.5, H * 0.48, suitColor, 10, 150);
  }

  if (dmg > 0) {
    const ty = targetKey === 'opponent' ? 64 : H - 64;
    if (targetKey === 'opponent') effects.opponentFlash = 1;
    else effects.playerFlash = 1;
    effects.spawnFloater(165, ty, `-${dmg}`, '#fb7185', 24);
  }
  if (wardGain > 0) {
    const ay = targetKey === 'opponent' ? H - 64 : 64;
    effects.spawnFloater(95, ay - 22, `+${wardGain} Ward`, '#fbbf24', 17);
  }
  if (healGain > 0) {
    const ay = targetKey === 'opponent' ? H - 64 : 64;
    effects.spawnFloater(230, ay - 22, `+${healGain} HP`, '#34d399', 17);
  }

  if (state.screen === 'win') {
    sound.victory();
    effects.spawnBurst(W * 0.5, H * 0.45, '#34d399', 40, 320);
    effects.spawnBurst(W * 0.5, H * 0.45, '#fbbf24', 30, 260);
    announce('Victory! You defeated Vespera.');
  } else if (state.screen === 'loss') {
    sound.defeat();
    effects.spawnBurst(W * 0.5, H * 0.45, '#f43f5e', 34, 280);
    announce('Defeat! Vespera won the duel.');
  }
}

function handleAction(hit) {
  if (!hit) return;

  if (hit.type === 'relic' && state.screen === 'title') {
    state.relicId = hit.relicId;
    sound.cardHover();
    return;
  }

  if (hit.type === 'button') {
    if (hit.id === 'start' || hit.id === 'restart') {
      sound.cardPlay();
      startNewMatch();
    } else if (hit.id === 'title') {
      sound.turnEnd();
      state.screen = 'title';
    } else if (hit.id === 'rules') {
      sound.cardHover();
      state.showRules = true;
    } else if (hit.id === 'close_rules') {
      sound.cardHover();
      state.showRules = false;
    } else if (hit.id === 'mute') {
      sound.toggleMute();
    } else if (hit.id === 'cycle') {
      if (state.turn === 'player' && !state.player.cycledThisTurn) {
        state.cycleMode = !state.cycleMode;
        sound.cardHover();
      }
    } else if (hit.id === 'end_turn') {
      if (state.turn === 'player' && state.screen === 'play') {
        sound.turnEnd();
        beginNextTurn(state);
        aiTimer = 0.55;
        announce('Opponent turn.');
      }
    }
    return;
  }

  if (hit.type === 'card' && state.screen === 'play' && state.turn === 'player' && !state.showRules) {
    if (state.cycleMode) {
      const res = cyclePlayerCard(state, hit.uid);
      if (res.ok) {
        sound.cardCycle();
        effects.spawnFloater(view.width * 0.5, view.height * 0.72, '+1 Mana  +1 Card', '#60a5fa', 18);
      }
    } else {
      const box = hitboxes.find((b) => b.id === hit.id);
      const res = playCard(state, 'player', hit.uid);
      if (res.ok) {
        if (box) {
          motion.launchFlight(res.card, box.x, box.y, view.width * 0.5 - 65, view.height * 0.48 - 92);
        }
        applyPlayFeedback(res);
      }
    }
  }
}

function findHit(px, py) {
  for (let i = hitboxes.length - 1; i >= 0; i--) {
    const b = hitboxes[i];
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
      return b;
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const px = e.clientX - rect.left;
  const py = e.clientY - rect.top;
  const hit = findHit(px, py);
  const nextId = hit ? hit.id : null;
  if (nextId !== hoverId) {
    hoverId = nextId;
    if (hoverId && hoverId.startsWith('card:')) sound.cardHover();
  }
  canvas.style.cursor = hit ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const px = e.clientX - rect.left;
  const py = e.clientY - rect.top;
  const hit = findHit(px, py);
  handleAction(hit);
});

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'm') {
    sound.toggleMute();
    return;
  }
  if (key === 'escape' && state.showRules) {
    state.showRules = false;
    return;
  }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
    startNewMatch();
    return;
  }
  if ((state.screen === 'win' || state.screen === 'loss') && key === 'r') {
    startNewMatch();
    return;
  }
  if (state.screen !== 'play' || state.showRules || state.turn !== 'player') return;

  if (key === 'c' && !state.player.cycledThisTurn) {
    state.cycleMode = !state.cycleMode;
    sound.cardHover();
  } else if (key === 'e' || key === ' ') {
    e.preventDefault();
    sound.turnEnd();
    beginNextTurn(state);
    aiTimer = 0.55;
  } else if (key >= '1' && key <= '6') {
    const idx = Number(key) - 1;
    const card = state.player.hand[idx];
    if (card) {
      handleAction({ type: 'card', id: `card:${card.uid}`, uid: card.uid });
    }
  }
});

/**
 * Optional deterministic shot presets via URL query (?shot=title|play|win|loss&seed=1)
 * for clean screenshot verification.
 */
function applyShotQueryIfPresent() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed')) || 42;
  if (!shot) return;

  if (shot === 'title') {
    state = createMatchState(seed);
    state.screen = 'title';
  } else if (shot === 'play') {
    state = createMatchState(seed, 'sunfire_lens');
    state.round = 3;
    state.chainPips = 1;
    state.player.mana = 4;
    state.player.maxMana = 4;
    state.player.hp = 21;
    state.player.ward = 4;
    state.opponent.hp = 16;
    state.opponent.ward = 4;
    const lead = state.player.hand[0];
    if (lead) playCard(state, 'player', lead.uid);
    state.player.mana = 4;
    effects.spawnBurst(view.width * 0.5, view.height * 0.48, '#fbbf24', 18, 120);
    state.log = [
      'You played Forge Nova [COUNTER-BREAK!]',
      'Vespera played Brass Buckler (+4 Ward)',
      'Round 3 — Your Turn',
    ];
  } else if (shot === 'win') {
    state = createMatchState(seed);
    state.round = 6;
    state.player.hp = 14;
    state.player.ward = 4;
    state.opponent.hp = 0;
    state.stats = { resonances: 4, counterBreaks: 3, damageDealt: 31, cardsPlayed: 11 };
    state.screen = 'win';
  } else if (shot === 'loss') {
    state = createMatchState(seed);
    state.round = 7;
    state.player.hp = 0;
    state.opponent.hp = 9;
    state.opponent.ward = 3;
    state.stats = { resonances: 2, counterBreaks: 1, damageDealt: 18, cardsPlayed: 10 };
    state.screen = 'loss';
  }
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
applyShotQueryIfPresent();

let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;

  if (state.screen === 'play' && state.turn === 'opponent') {
    aiTimer -= dt;
    if (aiTimer <= 0) {
      const choice = chooseOpponentPlay(state);
      if (choice) {
        const res = playCard(state, 'opponent', choice.uid);
        applyPlayFeedback(res);
        aiTimer = 0.65;
      } else {
        beginNextTurn(state);
        announce(`Round ${state.round} — Your turn.`);
      }
    }
  }

  effects.update(dt);
  const hoveredUid = hoverId && hoverId.startsWith('card:') ? hoverId.slice(5) : null;
  motion.update(dt, state.player.hand, hoveredUid);
  hitboxes = renderGame(ctx, state, effects, motion, view, ts / 1000, hoverId, sound.muted);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
