/**
 * HiDPI Canvas 2D renderer for Astrolabe: Four-Suit Duel.
 * Draws the table, custom suit emblems, procedural card art, HUD, title, rules, win, and loss screens.
 */

import { createStarfield, easeOutCubic } from './anim.js';
import { CARD_TEMPLATES, RELICS, RELIC_ORDER, SUITS, SUIT_ORDER } from './cards.js';
import { previewCardBonuses } from './engine.js';

const STARS = createStarfield(80);

/**
 * Draws a rounded rectangle path.
 */
export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Draws the distinct geometric emblem for a suit at (cx, cy) with radius `r`.
 * Ensures suits are told apart by both color and shape.
 */
export function drawSuitEmblem(ctx, suitId, cx, cy, r) {
  const suit = SUITS[suitId] || SUITS.pyre;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = suit.color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.2, r * 0.14);

  if (suitId === 'pyre') {
    // Stylized 4-point Flame / Diamond-shard
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.85, -r * 0.15, r * 0.55, r * 0.65);
    ctx.quadraticCurveTo(0, r * 1.05, -r * 0.55, r * 0.65);
    ctx.quadraticCurveTo(-r * 0.85, -r * 0.15, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Inner core
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(0, r * 0.18, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (suitId === 'verdant') {
    // Stylized Tri-leaf / Botanical Crest
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.95, -r * 0.45, r * 0.9, r * 0.55, 0, r * 0.95);
    ctx.bezierCurveTo(-r * 0.9, r * 0.55, -r * 0.95, -r * 0.45, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#092217';
    ctx.lineWidth = Math.max(1.2, r * 0.12);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(0, r * 0.68);
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.35, -r * 0.25);
    ctx.moveTo(0, r * 0.25);
    ctx.lineTo(-r * 0.35, 0);
    ctx.stroke();
  } else if (suitId === 'tide') {
    // Stylized Crescent Wave / Droplet
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.85, -r * 0.1, r * 0.9, r * 0.8, 0, r * 0.95);
    ctx.bezierCurveTo(-r * 0.9, r * 0.8, -r * 0.85, -r * 0.1, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#e0faff';
    ctx.lineWidth = Math.max(1.2, r * 0.14);
    ctx.beginPath();
    ctx.arc(0, r * 0.18, r * 0.38, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    // Bastion: Hexagonal Shield
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.86, -r * 0.48);
    ctx.lineTo(r * 0.78, r * 0.35);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.78, r * 0.35);
    ctx.lineTo(-r * 0.86, -r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#2a1d06';
    ctx.lineWidth = Math.max(1.2, r * 0.12);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(0, r * 0.58);
    ctx.moveTo(-r * 0.45, -r * 0.08);
    ctx.lineTo(r * 0.45, -r * 0.08);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws bespoke multi-layered procedural vector art inside a card's illustration window.
 */
function drawCardArt(ctx, card, cx, cy, w, h) {
  const suit = SUITS[card.suit];
  ctx.save();
  ctx.translate(cx, cy);

  // Cosmic radial glow & subtle horizon line
  const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, w * 0.72);
  grad.addColorStop(0, suit.glow);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(-w / 2, -h / 2, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(w, h) * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = suit.color;
  ctx.fillStyle = suit.color;
  ctx.lineWidth = 2.2;

  const r = Math.min(w, h) * 0.36;
  if (card.art === 'dart' || card.art === 'lance') {
    // Blazing spear with trailing embers
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.2);
    ctx.lineTo(r * 0.44, r * 0.38);
    ctx.lineTo(0, r * 0.14);
    ctx.lineTo(-r * 0.44, r * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff5d6';
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -r * 0.2, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (card.art === 'nova') {
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * i) / 6;
      const len = i % 2 === 0 ? r * 1.18 : r * 0.68;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
  } else if (card.art === 'thorn' || card.art === 'fang') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, r * 0.55);
    ctx.quadraticCurveTo(-r * 0.1, -r * 1.05, r * 0.85, -r * 0.65);
    ctx.quadraticCurveTo(r * 0.22, r * 0.25, -r * 0.85, r * 0.55);
    ctx.fill();
    ctx.strokeStyle = '#d1fae5';
    ctx.stroke();
    ctx.fillStyle = '#a7f3d0';
    ctx.beginPath();
    ctx.arc(r * 0.25, -r * 0.25, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (card.art === 'leaf') {
    drawSuitEmblem(ctx, 'verdant', 0, 0, r * 1.02);
  } else if (card.art === 'ripple' || card.art === 'wave' || card.art === 'surge') {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.38 + i * 0.3), 0, Math.PI * 2);
      ctx.globalAlpha = 0.9 - i * 0.22;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#cffafe';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawSuitEmblem(ctx, 'bastion', 0, 0, r * 1.02);
  }
  ctx.restore();
}

/**
 * Draws a face-down card back with an astrolabe brass-star motif.
 */
export function drawCardBack(ctx, x, y, w, h, angle = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angle);
  const lx = -w / 2;
  const ly = -h / 2;

  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  roundRectPath(ctx, lx, ly, w, h, 10);
  const bg = ctx.createLinearGradient(lx, ly, lx + w, ly + h);
  bg.addColorStop(0, '#1e2640');
  bg.addColorStop(1, '#101526');
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#c89b3c';
  ctx.lineWidth = 2;
  ctx.stroke();

  roundRectPath(ctx, lx + 6, ly + 6, w - 12, h - 12, 7);
  ctx.strokeStyle = 'rgba(200, 155, 60, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Astrolabe rings
  ctx.strokeStyle = 'rgba(200, 155, 60, 0.65)';
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(w, h) * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(w, h) * 0.12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a face-up card with cost, suit emblem, vector art, name, power badge, and effect.
 */
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const {
    angle = 0,
    scale = 1,
    playable = true,
    hovered = false,
    resonance = false,
    counterBreak = false,
    cycleMode = false,
    badgeText = null,
  } = opts;

  const suit = SUITS[card.suit] || SUITS.pyre;

  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const lx = -w / 2;
  const ly = -h / 2;

  // Outer shadow / bonus aura
  if (hovered) {
    ctx.shadowColor = counterBreak ? '#fbbf24' : resonance ? '#38bdf8' : suit.color;
    ctx.shadowBlur = 22;
  } else if (counterBreak || resonance) {
    ctx.shadowColor = counterBreak ? 'rgba(251, 191, 36, 0.7)' : 'rgba(56, 189, 248, 0.65)';
    ctx.shadowBlur = 14;
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
  }

  roundRectPath(ctx, lx, ly, w, h, 11);
  const bg = ctx.createLinearGradient(lx, ly, lx, ly + h);
  bg.addColorStop(0, suit.bgTop);
  bg.addColorStop(1, suit.bgBottom);
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = hovered ? 3 : counterBreak || resonance ? 2.6 : 1.8;
  ctx.strokeStyle = cycleMode
    ? '#f43f5e'
    : counterBreak
      ? '#fbbf24'
      : resonance
        ? '#38bdf8'
        : hovered
          ? '#ffffff'
          : suit.color;
  ctx.stroke();

  if (!playable && !cycleMode) {
    ctx.fillStyle = 'rgba(7, 10, 18, 0.42)';
    roundRectPath(ctx, lx, ly, w, h, 11);
    ctx.fill();
  }

  // Top Mana Cost Orb
  const orbR = Math.max(12, w * 0.12);
  ctx.fillStyle = playable ? '#1d4ed8' : '#334155';
  ctx.beginPath();
  ctx.arc(lx + orbR + 6, ly + orbR + 6, orbR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = playable ? '#93c5fd' : '#64748b';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.round(orbR * 1.15)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), lx + orbR + 6, ly + orbR + 7);

  // Top-right Suit Emblem
  drawSuitEmblem(ctx, card.suit, lx + w - orbR - 7, ly + orbR + 6, orbR * 0.85);

  // Art window
  const artX = lx + 9;
  const artY = ly + orbR * 2 + 12;
  const artW = w - 18;
  const artH = h * 0.38;
  roundRectPath(ctx, artX, artY, artW, artH, 7);
  ctx.fillStyle = 'rgba(9, 12, 22, 0.65)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();
  drawCardArt(ctx, card, 0, artY + artH / 2, artW, artH);

  // Card Name
  const nameY = artY + artH + 16;
  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${Math.max(11, Math.round(w * 0.095))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name, 0, nameY);

  // Suit & Power strip
  const pillY = nameY + 18;
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  roundRectPath(ctx, lx + 10, pillY - 9, w - 20, 18, 5);
  ctx.fill();
  ctx.fillStyle = suit.color;
  ctx.font = `700 ${Math.max(10, Math.round(w * 0.075))}px system-ui, sans-serif`;
  ctx.fillText(`${suit.name.toUpperCase()}  •  PWR ${card.power}`, 0, pillY);

  // Effect text
  ctx.fillStyle = '#cbd5e1';
  ctx.font = `600 ${Math.max(10, Math.round(w * 0.08))}px system-ui, sans-serif`;
  ctx.fillText(card.desc, 0, ly + h - 18);

  // Optional floating pill above card (RESONANCE / COUNTER / NEXT LEAD)
  const pillLabel =
    badgeText ||
    (counterBreak && resonance
      ? 'COUNTER + RESONANCE!'
      : counterBreak
        ? 'COUNTER-BREAK!'
        : resonance
          ? 'RESONANCE'
          : null);
  if (pillLabel) {
    const pw = Math.min(w + 18, Math.max(88, pillLabel.length * 7.2 + 16));
    const ph = 20;
    const py = ly - 24;
    roundRectPath(ctx, -pw / 2, py, pw, ph, 10);
    ctx.fillStyle = counterBreak ? '#f59e0b' : resonance ? '#0ea5e9' : '#6366f1';
    ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.font = '800 10.5px system-ui, sans-serif';
    ctx.fillText(pillLabel, 0, py + ph / 2 + 0.5);
  }

  ctx.restore();
}

/**
 * Draws the cosmic-alchemist table background with astrolabe brass rings.
 */
function drawTableBackground(ctx, W, H, time) {
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  bg.addColorStop(0, '#16213e');
  bg.addColorStop(0.55, '#0f1629');
  bg.addColorStop(1, '#070a12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Twinkling cosmic starfield
  for (const s of STARS) {
    const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
    ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.nx * W, s.ny * H, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Astrolabe brass rings in center
  ctx.save();
  ctx.translate(W * 0.5, H * 0.49);
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.12)';
  ctx.lineWidth = 1.5;
  for (const rad of [130, 210, 295]) {
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.rotate(time * 0.04);
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 195, Math.sin(a) * 195);
    ctx.lineTo(Math.cos(a) * 218, Math.sin(a) * 218);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a bespoke character portrait emblem (Astral Tactician or Vespera).
 */
function drawAvatar(ctx, cx, cy, r, isPlayer) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = isPlayer ? '#0c2340' : '#2d1222';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isPlayer ? '#38bdf8' : '#fb7185';
  ctx.stroke();

  if (isPlayer) {
    // Star-hooded Tactician silhouette
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.arc(0, -r * 0.12, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-r * 0.58, r * 0.65);
    ctx.quadraticCurveTo(0, r * 0.05, r * 0.58, r * 0.65);
    ctx.closePath();
    ctx.fill();
  } else {
    // Vespera Clockwork Archivist (crescent visor & brass halo)
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -r * 0.1, r * 0.55, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.arc(0, -r * 0.1, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-r * 0.24, -r * 0.16, r * 0.48, r * 0.12);
  }
  ctx.restore();
}

/**
 * Draws a life/ward/mana HUD panel with avatar and glowing Mana gems.
 */
function drawStatusPanel(ctx, side, x, y, w, h, isPlayer, flashAmount) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fillStyle = flashAmount > 0 ? `rgba(239, 68, 68, ${0.25 + flashAmount * 0.35})` : 'rgba(13, 18, 32, 0.88)';
  ctx.fill();
  ctx.strokeStyle = isPlayer ? 'rgba(56, 189, 248, 0.5)' : 'rgba(244, 63, 94, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Avatar
  drawAvatar(ctx, x + 28, y + 32, 18, isPlayer);

  // Name
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '700 13.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(side.name, x + 54, y + 10);

  // HP Bar
  const barX = x + 54;
  const barY = y + 31;
  const barW = w - 68;
  const barH = 18;
  roundRectPath(ctx, barX, barY, barW, barH, 9);
  ctx.fillStyle = '#1e293b';
  ctx.fill();

  const hpPct = Math.max(0, Math.min(1, side.hp / side.maxHp));
  if (hpPct > 0) {
    roundRectPath(ctx, barX, barY, Math.max(16, barW * hpPct), barH, 9);
    ctx.fillStyle = hpPct > 0.4 ? (isPlayer ? '#10b981' : '#ef4444') : '#f59e0b';
    ctx.fill();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`HP ${side.hp} / ${side.maxHp}`, barX + barW / 2, barY + barH / 2 + 0.5);

  // Bottom row: Ward + Mana Gems + Deck
  const rowY = y + 64;
  ctx.textAlign = 'left';
  ctx.font = '700 12.5px system-ui, sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`WARD ${side.ward}`, x + 14, rowY);

  // Glowing Mana Gems
  const gemStartX = x + 94;
  for (let i = 0; i < side.maxMana; i++) {
    const gx = gemStartX + i * 14;
    const filled = i < side.mana;
    ctx.beginPath();
    ctx.arc(gx, rowY, 5, 0, Math.PI * 2);
    ctx.fillStyle = filled ? '#38bdf8' : '#1e293b';
    ctx.fill();
    ctx.strokeStyle = filled ? '#bae6fd' : '#475569';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'right';
  ctx.fillText(`DECK ${side.deck.length}`, x + w - 14, rowY);

  ctx.restore();
}

/**
 * Draws the four-suit Counter-Wheel compass on the left side of the table.
 */
function drawCounterWheel(ctx, cx, cy, r) {
  ctx.save();
  roundRectPath(ctx, cx - r - 28, cy - r - 38, (r + 28) * 2, (r + 38) * 2, 14);
  ctx.fillStyle = 'rgba(13, 18, 32, 0.8)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 155, 60, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#e2c47c';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COUNTER WHEEL', cx, cy - r - 20);

  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]; // Pyre, Verdant, Tide, Bastion
  for (let i = 0; i < 4; i++) {
    const a1 = angles[i];
    const a2 = angles[(i + 1) % 4];
    const x1 = cx + Math.cos(a1) * r;
    const y1 = cy + Math.sin(a1) * r;
    const x2 = cx + Math.cos(a2) * r;
    const y2 = cy + Math.sin(a2) * r;

    // Arrow from i to i+1
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x1 * 0.82 + cx * 0.18, y1 * 0.82 + cy * 0.18);
    ctx.lineTo(x2 * 0.82 + cx * 0.18, y2 * 0.82 + cy * 0.18);
    ctx.stroke();

    drawSuitEmblem(ctx, SUIT_ORDER[i], x1, y1, 13);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 10.5px system-ui, sans-serif';
  ctx.fillText('Match Suit = Resonance', cx, cy + r + 24);
  ctx.restore();
}

/**
 * Draws a clickable UI button and records its hitbox.
 */
function drawButton(ctx, hitboxes, id, x, y, w, h, label, opts = {}) {
  const { primary = false, active = false, disabled = false, hovered = false } = opts;
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 10);
  if (disabled) {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.5)';
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
  } else if (active) {
    ctx.fillStyle = '#e11d48';
    ctx.strokeStyle = '#fda4af';
  } else if (primary) {
    ctx.fillStyle = hovered ? '#f59e0b' : '#d97706';
    ctx.strokeStyle = '#fde68a';
  } else {
    ctx.fillStyle = hovered ? 'rgba(51, 65, 85, 0.95)' : 'rgba(24, 33, 54, 0.9)';
    ctx.strokeStyle = hovered ? '#93c5fd' : 'rgba(148, 163, 184, 0.45)';
  }
  ctx.lineWidth = 1.8;
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = disabled ? '#64748b' : '#ffffff';
  ctx.font = `700 ${primary ? 15 : 13}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();

  if (!disabled) {
    hitboxes.push({ type: 'button', id, x, y, w, h });
  }
}

/**
 * Renders the Title Screen with Relic selector.
 */
function renderTitleScreen(ctx, state, W, H, time, hitboxes, hoverId, muted) {
  drawTableBackground(ctx, W, H, time);

  // Decorative fanned showcase cards
  const showcase = [
    CARD_TEMPLATES[1], // Solar Lance (Pyre)
    CARD_TEMPLATES[4], // Grove Mend (Verdant)
    CARD_TEMPLATES[7], // Undertow (Tide)
    CARD_TEMPLATES[11], // Citadel Slam (Bastion)
  ];
  const cardW = Math.min(134, W * 0.12);
  const cardH = cardW * 1.42;
  const baseY = H * 0.37;
  showcase.forEach((tpl, i) => {
    const offset = i - 1.5;
    const cx = W * 0.5 + offset * (cardW * 1.06) - cardW / 2;
    const cy = baseY + Math.abs(offset) * 10 + Math.sin(time * 1.8 + i) * 3;
    drawCard(ctx, tpl, cx, cy, cardW, cardH, {
      angle: offset * 0.055,
      playable: true,
      resonance: i === 2,
      counterBreak: i === 0,
    });
  });

  // Title Header
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText('ORIGINAL TACTICAL CARD GAME', W * 0.5, H * 0.08);

  ctx.fillStyle = '#f8fafc';
  ctx.font = `900 ${Math.min(50, Math.round(W * 0.045))}px system-ui, sans-serif`;
  ctx.fillText('ASTROLABE', W * 0.5, H * 0.15);

  ctx.fillStyle = '#93c5fd';
  ctx.font = `600 ${Math.min(20, Math.round(W * 0.02))}px system-ui, sans-serif`;
  ctx.fillText('Four-Suit Duel  •  Resonance, Relics & Counter-Break', W * 0.5, H * 0.21);

  // Suit legend strip
  const legendY = H * 0.285;
  SUIT_ORDER.forEach((sId, idx) => {
    const sx = W * 0.5 + (idx - 1.5) * 136;
    drawSuitEmblem(ctx, sId, sx - 34, legendY, 11);
    ctx.fillStyle = SUITS[sId].color;
    ctx.font = '700 13.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(SUITS[sId].name, sx - 16, legendY);
  });
  ctx.restore();

  // Relic Selector Strip
  const relicW = 204;
  const relicH = 54;
  const relicY = H * 0.72;
  RELIC_ORDER.forEach((rId, idx) => {
    const relic = RELICS[rId];
    const rx = W * 0.5 + (idx - 1) * (relicW + 14) - relicW / 2;
    const selected = state.relicId === rId;
    const hovered = hoverId === `relic:${rId}`;
    ctx.save();
    roundRectPath(ctx, rx, relicY, relicW, relicH, 10);
    ctx.fillStyle = selected ? 'rgba(30, 58, 138, 0.85)' : 'rgba(15, 23, 42, 0.86)';
    ctx.fill();
    ctx.strokeStyle = selected ? '#fbbf24' : hovered ? '#93c5fd' : 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = selected ? 2.2 : 1.4;
    ctx.stroke();

    drawSuitEmblem(ctx, relic.suit, rx + 22, relicY + relicH / 2, 11);
    ctx.textAlign = 'left';
    ctx.fillStyle = selected ? '#fde68a' : '#f1f5f9';
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.fillText(relic.name, rx + 42, relicY + 20);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 10.5px system-ui, sans-serif';
    ctx.fillText(relic.short, rx + 42, relicY + 38);
    ctx.restore();
    hitboxes.push({ type: 'relic', id: `relic:${rId}`, relicId: rId, x: rx, y: relicY, w: relicW, h: relicH });
  });

  // Buttons
  const btnW = 200;
  const btnH = 46;
  drawButton(ctx, hitboxes, 'start', W * 0.5 - btnW - 12, H * 0.85, btnW, btnH, 'Play Match', {
    primary: true,
    hovered: hoverId === 'start',
  });
  drawButton(ctx, hitboxes, 'rules', W * 0.5 + 12, H * 0.85, btnW, btnH, 'How to Play', {
    hovered: hoverId === 'rules',
  });
  drawButton(ctx, hitboxes, 'mute', W - 122, 18, 102, 34, muted ? 'Sound: OFF' : 'Sound: ON', {
    hovered: hoverId === 'mute',
  });
}

/**
 * Renders the Rules modal overlay.
 */
function renderRulesModal(ctx, W, H, hitboxes, hoverId) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 6, 12, 0.78)';
  ctx.fillRect(0, 0, W, H);

  const mw = Math.min(640, W - 48);
  const mh = Math.min(430, H - 48);
  const mx = (W - mw) / 2;
  const my = (H - mh) / 2;

  roundRectPath(ctx, mx, my, mw, mh, 16);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to Play Astrolabe', W / 2, my + 34);

  const lines = [
    '• Goal: Reduce Vespera from 25 HP to 0 HP before she defeats you.',
    '• Mana: Gain +1 Max Mana each round (up to 6). Play any cards you can afford.',
    '• Resonance: Play a card matching the Center Arena Suit for its bonus:',
    '    Pyre (+2 Dmg)  •  Verdant (+2 Heal)  •  Tide (Draw 1)  •  Bastion (+3 Ward)',
    '• Counter-Break: Vespera telegraphs her next lead card on the top-right.',
    '    Play its Counter Suit (Pyre > Verdant > Tide > Bastion > Pyre) for +3 Dmg',
    '    and to shatter half of her Ward!',
    '• Cycle [C]: Once per turn, discard 1 card to gain +1 Mana and draw 1 card.',
    '• Controls: Click cards (or keys 1–6), [E]/Space = End Turn, [M] = Mute.',
  ];

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 14px system-ui, sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, mx + 28, my + 82 + i * 31);
  });

  drawButton(ctx, hitboxes, 'close_rules', W / 2 - 80, my + mh - 60, 160, 40, 'Got It', {
    primary: true,
    hovered: hoverId === 'close_rules',
  });
  ctx.restore();
}

/**
 * Renders the Victory or Defeat screen overlay.
 */
function renderEndOverlay(ctx, state, W, H, hitboxes, hoverId) {
  const isWin = state.screen === 'win';
  ctx.save();
  ctx.fillStyle = isWin ? 'rgba(6, 22, 18, 0.78)' : 'rgba(24, 6, 12, 0.82)';
  ctx.fillRect(0, 0, W, H);

  const mw = Math.min(520, W - 40);
  const mh = 340;
  const mx = (W - mw) / 2;
  const my = (H - mh) / 2;

  roundRectPath(ctx, mx, my, mw, mh, 18);
  ctx.fillStyle = '#0d1322';
  ctx.fill();
  ctx.strokeStyle = isWin ? '#34d399' : '#f43f5e';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = isWin ? '#34d399' : '#fb7185';
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText(isWin ? 'VICTORY!' : 'DEFEAT', W / 2, my + 56);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(
    isWin
      ? 'You outmaneuvered Vespera and shattered her clockwork guard.'
      : 'Vespera overwhelmed your defenses. Adapt your Resonance and strike back!',
    W / 2,
    my + 96,
  );

  const stats = [
    `Rounds Played: ${state.round}`,
    `Your Remaining HP: ${state.player.hp}   |   Opponent HP: ${state.opponent.hp}`,
    `Resonances Triggered: ${state.stats.resonances}   |   Counter-Breaks: ${state.stats.counterBreaks}`,
    `Total Damage Dealt: ${state.stats.damageDealt}`,
  ];
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 14px system-ui, sans-serif';
  stats.forEach((s, i) => {
    ctx.fillText(s, W / 2, my + 144 + i * 28);
  });

  drawButton(ctx, hitboxes, 'restart', W / 2 - 172, my + mh - 68, 160, 44, 'Play Again', {
    primary: true,
    hovered: hoverId === 'restart',
  });
  drawButton(ctx, hitboxes, 'title', W / 2 + 12, my + mh - 68, 160, 44, 'Title Screen', {
    hovered: hoverId === 'title',
  });
  ctx.restore();
}

/**
 * Main frame render entry point. Returns hitboxes for pointer interaction.
 */
export function renderGame(ctx, state, effects, motion, view, time, hoverId, muted) {
  const { width: W, height: H } = view;
  const hitboxes = [];

  ctx.save();
  if (effects.shake > 0.2) {
    const sx = (Math.random() - 0.5) * effects.shake;
    const sy = (Math.random() - 0.5) * effects.shake;
    ctx.translate(sx, sy);
  }

  if (state.screen === 'title') {
    renderTitleScreen(ctx, state, W, H, time, hitboxes, hoverId, muted);
    if (state.showRules) renderRulesModal(ctx, W, H, hitboxes, hoverId);
    ctx.restore();
    return hitboxes;
  }

  drawTableBackground(ctx, W, H, time);

  // Top Opponent HUD (left)
  const panelW = Math.min(285, W * 0.26);
  const panelH = 88;
  drawStatusPanel(ctx, state.opponent, 20, 16, panelW, panelH, false, effects.opponentFlash);

  // Opponent Hand (top center, face-down fanned)
  const oppHand = state.opponent.hand;
  const oppCardW = Math.min(82, W * 0.068);
  const oppCardH = oppCardW * 1.4;
  const oppTotalW = oppHand.length * (oppCardW * 0.68);
  const oppStartX = W * 0.5 - oppTotalW / 2;
  oppHand.forEach((_, i) => {
    const ang = (i - (oppHand.length - 1) / 2) * 0.06;
    drawCardBack(ctx, oppStartX + i * (oppCardW * 0.68), 16 + Math.abs(ang) * 28, oppCardW, oppCardH, ang);
  });

  // Opponent Telegraphed Intent Card (top right)
  if (state.opponent.intentCard) {
    const intentW = Math.min(118, W * 0.1);
    const intentH = intentW * 1.42;
    const ix = W - intentW - 24;
    const iy = 34;
    drawCard(ctx, state.opponent.intentCard, ix, iy, intentW, intentH, {
      playable: true,
      badgeText: 'NEXT LEAD',
    });
  }

  // Center Clash Arena
  const centerCardW = Math.min(138, W * 0.115);
  const centerCardH = centerCardW * 1.42;
  const arenaX = W * 0.5 - centerCardW / 2;
  const arenaY = H * 0.48 - centerCardH / 2;

  // Arena slot frame
  roundRectPath(ctx, arenaX - 10, arenaY - 10, centerCardW + 20, centerCardH + 20, 14);
  ctx.fillStyle = 'rgba(8, 12, 22, 0.55)';
  ctx.fill();
  ctx.strokeStyle = state.arenaCard ? SUITS[state.arenaCard.suit].color : 'rgba(200, 155, 60, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (state.arenaCard) {
    drawCard(ctx, state.arenaCard, arenaX, arenaY, centerCardW, centerCardH, {
      playable: true,
      resonance: true,
      badgeText: `ARENA: ${SUITS[state.arenaCard.suit].name.toUpperCase()}`,
    });
  } else {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLASH ARENA', W * 0.5, H * 0.48);
  }

  // Counter Wheel + Active Relic & Astral Chain Meter (left)
  if (W >= 820) {
    drawCounterWheel(ctx, 118, H * 0.44, 46);
    const relic = RELICS[state.relicId] || RELICS.sunfire_lens;
    const rx = 24;
    const ry = H * 0.44 + 98;
    roundRectPath(ctx, rx, ry, 188, 66, 12);
    ctx.fillStyle = 'rgba(13, 18, 32, 0.84)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    drawSuitEmblem(ctx, relic.suit, rx + 20, ry + 20, 9);
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 11.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`RELIC: ${relic.name}`, rx + 36, ry + 24);

    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText('ASTRAL CHAIN:', rx + 14, ry + 48);
    for (let p = 0; p < 2; p++) {
      ctx.beginPath();
      ctx.arc(rx + 122 + p * 18, ry + 44, 6, 0, Math.PI * 2);
      ctx.fillStyle = p < state.chainPips ? '#38bdf8' : '#1e293b';
      ctx.fill();
      ctx.strokeStyle = p < state.chainPips ? '#e0f2fe' : '#475569';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  // Turn Banner & Combat Log (right of arena)
  const logW = Math.min(250, W * 0.24);
  const logX = W - logW - 20;
  const logY = H * 0.39;
  roundRectPath(ctx, logX, logY, logW, 138, 12);
  ctx.fillStyle = 'rgba(13, 18, 32, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = state.turn === 'player' ? '#38bdf8' : '#fb7185';
  ctx.font = '800 12.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`ROUND ${state.round} • ${state.turn === 'player' ? 'YOUR TURN' : 'VESPERA TURN'}`, logX + 12, logY + 20);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 11.5px system-ui, sans-serif';
  state.log.slice(0, 4).forEach((entry, idx) => {
    const trimmed = entry.length > 34 ? `${entry.slice(0, 32)}…` : entry;
    ctx.fillText(trimmed, logX + 12, logY + 46 + idx * 21);
  });

  // Player Status Panel (bottom left)
  drawStatusPanel(ctx, state.player, 20, H - panelH - 16, panelW, panelH, true, effects.playerFlash);

  // Action Buttons (bottom right)
  const btnX = W - 186;
  drawButton(ctx, hitboxes, 'end_turn', btnX, H - 72, 166, 48, 'End Turn [E]', {
    primary: true,
    disabled: state.turn !== 'player' || state.screen !== 'play',
    hovered: hoverId === 'end_turn',
  });
  drawButton(
    ctx,
    hitboxes,
    'cycle',
    btnX,
    H - 120,
    166,
    38,
    state.cycleMode ? 'Cancel Cycle' : state.player.cycledThisTurn ? 'Cycled' : 'Cycle Card [C]',
    {
      active: state.cycleMode,
      disabled: state.turn !== 'player' || state.player.cycledThisTurn || state.screen !== 'play',
      hovered: hoverId === 'cycle',
    },
  );
  drawButton(ctx, hitboxes, 'rules', btnX, H - 164, 78, 34, 'Rules', {
    hovered: hoverId === 'rules',
  });
  drawButton(ctx, hitboxes, 'mute', btnX + 88, H - 164, 78, 34, muted ? 'Muted' : 'Sound', {
    hovered: hoverId === 'mute',
  });

  // Player Hand (bottom center)
  const pHand = state.player.hand;
  const pCardW = Math.min(136, Math.max(96, (W - 440) / Math.max(4, pHand.length)));
  const pCardH = pCardW * 1.44;
  const spacing = pCardW * 0.94;
  const handTotalW = pHand.length * spacing;
  const handStartX = W * 0.5 - handTotalW / 2;
  const handBaseY = H - pCardH - 18;

  pHand.forEach((card, i) => {
    const id = `card:${card.uid}`;
    const isHovered = hoverId === id;
    const lift = motion ? motion.getHover(card.uid) : (isHovered ? 1 : 0);
    const affordable = state.turn === 'player' && card.cost <= state.player.mana;
    const { resonance, counterBreak } = previewCardBonuses(state, 'player', card);
    const cx = handStartX + i * spacing;
    const cy = handBaseY - lift * 24;

    drawCard(ctx, card, cx, cy, pCardW, pCardH, {
      playable: affordable,
      hovered: isHovered,
      resonance,
      counterBreak,
      cycleMode: state.cycleMode,
      scale: 1 + lift * 0.06,
    });

    hitboxes.push({
      type: 'card',
      id,
      uid: card.uid,
      x: cx,
      y: cy,
      w: pCardW,
      h: pCardH,
    });
  });

  // Flying cards animating into the Clash Arena
  if (motion && motion.flights.length > 0) {
    for (const f of motion.flights) {
      const t = easeOutCubic(f.progress);
      const fx = f.fromX + (f.toX - f.fromX) * t;
      const fy = f.fromY + (f.toY - f.fromY) * t;
      drawCard(ctx, f.card, fx, fy, centerCardW, centerCardH, {
        playable: true,
        scale: 0.92 + 0.08 * t,
      });
    }
  }

  // Tactical Hover Preview Pill (shows computed bonuses when hovering a card)
  if (hoverId && hoverId.startsWith('card:') && state.screen === 'play') {
    const hUid = hoverId.slice(5);
    const hCard = pHand.find((c) => c.uid === hUid);
    if (hCard) {
      const { resonance, counterBreak } = previewCardBonuses(state, 'player', hCard);
      const parts = [hCard.name, `Cost ${hCard.cost}`];
      if (resonance) parts.push(`Resonance (${SUITS[hCard.suit].resonanceText})`);
      if (counterBreak) parts.push('Counter-Break (+3 Dmg & Shatter 50% Ward)');
      if (!resonance && !counterBreak) parts.push(hCard.desc);
      const tip = parts.join('  •  ');
      const tw = Math.min(W - 40, Math.max(260, tip.length * 7.2 + 28));
      const tx = W * 0.5 - tw / 2;
      const ty = H * 0.67;
      roundRectPath(ctx, tx, ty, tw, 26, 13);
      ctx.fillStyle = 'rgba(10, 15, 28, 0.9)';
      ctx.fill();
      ctx.strokeStyle = counterBreak ? '#fbbf24' : resonance ? '#38bdf8' : 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tip, W * 0.5, ty + 13.5);
    }
  }

  // Particles & Floating Combat Text
  for (const p of effects.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const f of effects.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, f.life / 0.5));
    ctx.font = `900 ${f.size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#070a12';
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }

  if (state.screen === 'win' || state.screen === 'loss') {
    renderEndOverlay(ctx, state, W, H, hitboxes, hoverId);
  }
  if (state.showRules) {
    renderRulesModal(ctx, W, H, hitboxes, hoverId);
  }

  ctx.restore();
  return hitboxes;
}
