/**
 * Smooth animation helpers, starfield backdrop, and card-flight tweening
 * for Astrolabe: Four-Suit Duel.
 */

export function lerp(a, b, t) {
  return a + (b - a) * Math.min(1, t);
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

/**
 * Generates deterministic background stars for the cosmic astrolabe table.
 */
export function createStarfield(count = 72) {
  const stars = [];
  let s = 1337;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    stars.push({
      nx: next(),
      ny: next(),
      r: 0.7 + next() * 1.6,
      phase: next() * Math.PI * 2,
      speed: 0.8 + next() * 1.6,
    });
  }
  return stars;
}

/**
 * Tracks per-card smooth hover lift and active card-to-arena flight tweens.
 */
export class CardMotion {
  constructor() {
    this.hoverMap = new Map();
    this.flights = [];
  }

  getHover(uid) {
    return this.hoverMap.get(uid) ?? 0;
  }

  launchFlight(card, fromX, fromY, toX, toY) {
    this.flights.push({
      card,
      fromX,
      fromY,
      toX,
      toY,
      progress: 0,
      duration: 0.24,
    });
  }

  update(dt, hand, hoveredUid) {
    const activeUids = new Set(hand.map((c) => c.uid));
    for (const uid of this.hoverMap.keys()) {
      if (!activeUids.has(uid)) this.hoverMap.delete(uid);
    }
    for (const card of hand) {
      const target = card.uid === hoveredUid ? 1 : 0;
      const cur = this.hoverMap.get(card.uid) ?? 0;
      this.hoverMap.set(card.uid, lerp(cur, target, dt * 16));
    }

    for (let i = this.flights.length - 1; i >= 0; i--) {
      const f = this.flights[i];
      f.progress += dt / f.duration;
      if (f.progress >= 1) this.flights.splice(i, 1);
    }
  }
}
